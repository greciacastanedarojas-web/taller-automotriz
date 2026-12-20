/*****************************************************
 * INVENTARIO CON RESERVAS POR ORDEN DE TRABAJO
 * Taller automotriz · PostgreSQL (Supabase), funciones PL/pgSQL
 *
 * El problema del taller:
 *   Un repuesto puede estar en el estante pero ya "prometido" a otro
 *   carro. Contar solo lo que hay físicamente no basta.
 *
 * La solución:
 *   stock_actual      = lo que hay físicamente
 *   stock_reservado   = lo apartado para órdenes de trabajo (OT)
 *   stock_disponible  = stock_actual - stock_reservado  (columna calculada)
 *
 * El recorrido de un repuesto:
 *   1. inv_preparar_ot        → la OT pide repuestos y se reservan.
 *   2. inv__completar_reservas → si no alcanza, la OT queda en espera;
 *                                cuando entra stock, se completa en orden
 *                                de llegada (la primera OT que pidió).
 *   3. inv_recibir_compra     → al recibir una compra sube el stock,
 *                                se recalcula el costo promedio y se
 *                                completan las reservas pendientes.
 *   4. inv_consumir_reserva   → el técnico confirma cuánto usó: se
 *                                descuenta, se libera lo que sobró y
 *                                queda registrado en la OT con su costo.
 *   5. Si la OT se anula, todo lo reservado vuelve a estar disponible.
 *      Una OT no se puede entregar con reservas sin cerrar.
 *
 * Decisiones de diseño:
 * - Todo cambio de stock pasa por un "movimiento" (inv__mov): hay un
 *   historial completo de quién movió qué, cuándo y por qué.
 * - Cada función pública revisa primero el permiso del usuario
 *   (inv__exigir), según su rol.
 * - "for update" bloquea la fila del repuesto mientras se usa: si dos
 *   personas mueven el mismo repuesto a la vez, una espera a la otra y
 *   el stock nunca queda mal.
 * - Operaciones repetibles sin duplicar: cada operación trae su propia
 *   clave; si se envía dos veces (doble clic, internet lento), la
 *   segunda no hace nada.
 * - Los mensajes de error están en español y explican qué hacer.
 *
 * Funciones con prefijo inv__ (doble guion bajo) = internas.
 * Funciones con prefijo inv_  (un guion bajo)    = las que usa la app.
 *   Las internas no se pueden llamar desde fuera: se les retiró el
 *   permiso de ejecución, así que solo las usan las funciones públicas
 *   (que sí revisan permisos).
 *****************************************************/


/* ===================================================
 * AYUDANTES INTERNOS
 * =================================================== */

-- Correo del usuario que está haciendo la operación (para el historial).
CREATE OR REPLACE FUNCTION public.inv__email()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select email::text from auth.users where id = auth.uid()
$function$;

-- Corta la operación si el usuario no tiene el permiso del módulo.
CREATE OR REPLACE FUNCTION public.inv__exigir(p_modulo text, p_accion text)
 RETURNS void
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if not coalesce(public.tiene_permiso(p_modulo, p_accion), false) then
    raise exception 'No tiene permiso (%: %)', p_modulo, p_accion using errcode = '42501';
  end if;
end $function$;

-- Registra un movimiento de inventario. Es la ÚNICA puerta por la que
-- cambia el stock: así todo queda en el historial.
CREATE OR REPLACE FUNCTION public.inv__mov(p_repuesto uuid, p_tipo text, p_cantidad integer, p_motivo text, p_costo numeric, p_ot uuid, p_compra uuid, p_reserva uuid, p_clave uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  insert into public.movimientos_inventario
    (id_repuesto_uuid, tipo_movimiento, cantidad, motivo, costo_unitario, id_ot_uuid, id_compra, id_reserva,
     usuario_id, usuario_email, clave_operacion)
  values (p_repuesto, p_tipo, p_cantidad, p_motivo, p_costo, p_ot, p_compra, p_reserva,
          auth.uid(), public.inv__email(), p_clave);
end $function$;


/* ===================================================
 * 1. RESERVAR REPUESTOS PARA UNA OT
 * =================================================== */

-- Recibe la lista de repuestos que necesita la OT y crea o ajusta sus
-- reservas. Devuelve, por repuesto, cuánto se pidió, cuánto se reservó
-- y cuánto falta.
CREATE OR REPLACE FUNCTION public.inv_preparar_ot(p_id_ot uuid, p_items jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_ot record; it jsonb; v_rep uuid; v_q integer; v_det bigint; r record; v_exceso integer; v_sal jsonb := '[]'::jsonb;
begin
  if not (coalesce(public.tiene_permiso('ordenes', 'editar'), false) or coalesce(public.tiene_permiso('ordenes', 'crear'), false)) then
    raise exception 'No tiene permiso (ordenes: crear o editar)' using errcode = '42501';
  end if;
  select ot.*, c.id_cotizacion into v_ot from public.ordenes_trabajo ot left join public.cotizaciones c on c.id_cotizacion_uuid = ot.id_cotizacion_uuid
   where ot.id_ot_uuid = p_id_ot for update of ot;
  if not found then raise exception 'La OT no existe'; end if;
  if upper(btrim(v_ot.estado)) in ('ANULADO','ENTREGADO') then raise exception 'La OT está % y no admite reservas', v_ot.estado; end if;
  if jsonb_typeof(p_items) <> 'array' then raise exception 'Lista de repuestos inválida'; end if;

  -- Se recorren en orden fijo de repuesto para que dos operaciones
  -- simultáneas bloqueen en el mismo orden y no se traben entre sí.
  for it in select * from jsonb_array_elements(p_items) order by (value->>'id_repuesto') loop
    v_rep := nullif(it->>'id_repuesto', '')::uuid;
    v_q := (it->>'cantidad')::integer;
    v_det := nullif(it->>'id_detalle', '')::bigint;
    if v_rep is null or not exists (select 1 from public.repuestos where id_repuesto_uuid = v_rep) then raise exception 'Producto inexistente'; end if;
    if v_q is null or v_q <= 0 then raise exception 'La cantidad requerida debe ser mayor que cero'; end if;
    if v_det is not null and not exists (select 1 from public.detalle_cotizacion where id_detalle = v_det and id_cotizacion = v_ot.id_cotizacion) then
      raise exception 'El ítem % no pertenece a la cotización de esta OT', v_det;
    end if;
    perform 1 from public.repuestos where id_repuesto_uuid = v_rep for update;

    select * into r from public.inventario_reservas where id_ot_uuid = p_id_ot and id_repuesto_uuid = v_rep for update;
    if not found then
      insert into public.inventario_reservas (id_ot_uuid, id_repuesto_uuid, id_detalle_cotizacion, cantidad_requerida, creado_por, creado_email)
      values (p_id_ot, v_rep, v_det, v_q, auth.uid(), public.inv__email());
    elsif r.estado <> 'ACTIVA' then
      raise exception 'El repuesto ya se cerró en esta OT (%): no se vuelve a reservar', r.estado;
    else
      -- Si ahora se piden menos unidades, se devuelve lo que sobra.
      v_exceso := r.cantidad_reservada - v_q;
      if v_exceso > 0 then
        perform public.inv__mov(v_rep, 'LIBERACION', v_exceso, 'Ajuste de requerimiento en ' || v_ot.numero_ot, null, p_id_ot, null, r.id_reserva);
        update public.inventario_reservas set cantidad_reservada = v_q where id_reserva = r.id_reserva;
      end if;
      update public.inventario_reservas set cantidad_requerida = v_q, id_detalle_cotizacion = coalesce(v_det, id_detalle_cotizacion) where id_reserva = r.id_reserva;
      if v_exceso > 0 then perform public.inv__completar_reservas(v_rep); end if;
    end if;
    perform public.inv__completar_reservas(v_rep);
  end loop;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id_reserva', rs.id_reserva, 'id_repuesto', rs.id_repuesto_uuid, 'requerida', rs.cantidad_requerida,
           'reservada', rs.cantidad_reservada, 'faltante', rs.cantidad_requerida - rs.cantidad_reservada,
           'stock_fisico', coalesce(p.stock_actual, 0), 'stock_reservado', p.stock_reservado, 'stock_disponible', p.stock_disponible)
           order by p.nombre), '[]'::jsonb)
    into v_sal
    from public.inventario_reservas rs join public.repuestos p on p.id_repuesto_uuid = rs.id_repuesto_uuid
   where rs.id_ot_uuid = p_id_ot and rs.estado = 'ACTIVA';
  return v_sal;
end $function$;


/* ===================================================
 * 2. COMPLETAR RESERVAS PENDIENTES (por orden de llegada)
 * =================================================== */

-- Reparte el stock disponible de un repuesto entre las OT que todavía
-- esperan unidades, empezando por la que pidió primero.
-- Devuelve cuántas reservas recibieron unidades.
CREATE OR REPLACE FUNCTION public.inv__completar_reservas(p_repuesto uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  r record; v_disp integer; v_toma integer; n integer := 0;
begin
  perform 1 from public.repuestos where id_repuesto_uuid = p_repuesto for update;
  for r in select rs.id_reserva, rs.id_ot_uuid, rs.cantidad_requerida - rs.cantidad_reservada as falta, ot.numero_ot
             from public.inventario_reservas rs join public.ordenes_trabajo ot on ot.id_ot_uuid = rs.id_ot_uuid
            where rs.id_repuesto_uuid = p_repuesto and rs.estado = 'ACTIVA'
              and rs.cantidad_reservada < rs.cantidad_requerida
              and upper(btrim(ot.estado)) in ('PENDIENTE','EN PROCESO','EN PAUSA','FINALIZADO')
            order by rs.secuencia
            for update of rs loop
    select coalesce(stock_actual, 0) - stock_reservado into v_disp from public.repuestos where id_repuesto_uuid = p_repuesto;
    exit when v_disp <= 0;
    v_toma := least(v_disp, r.falta);
    update public.inventario_reservas set cantidad_reservada = cantidad_reservada + v_toma where id_reserva = r.id_reserva;
    perform public.inv__mov(p_repuesto, 'RESERVA', v_toma, 'Reserva para ' || r.numero_ot, null, r.id_ot_uuid, null, r.id_reserva);
    n := n + 1;
  end loop;
  return n;
end $function$;


/* ===================================================
 * 3. RECIBIR UNA COMPRA
 * =================================================== */

-- Ingresa al stock los productos de una compra, recalcula el costo
-- promedio ponderado de cada uno y completa reservas pendientes.
-- Si la compra ya fue recibida, no la vuelve a sumar.
CREATE OR REPLACE FUNCTION public.inv_recibir_compra(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare c record; d record; v_stock integer; v_prom numeric; v_nuevo numeric; v_res integer := 0; v_n integer := 0;
begin
  perform public.inv__exigir('inventario', 'editar');
  select * into c from public.compras_inventario where id_compra = p_id for update;
  if not found then raise exception 'La compra no existe'; end if;
  if c.estado = 'RECIBIDA' then return jsonb_build_object('ya_recibida', true, 'productos', 0, 'reservas_completadas', 0); end if;
  if c.estado = 'ANULADA' then raise exception 'La compra está anulada'; end if;

  for d in select * from public.compras_inventario_detalle where id_compra = p_id order by id_repuesto_uuid loop
    select coalesce(stock_actual, 0), costo_promedio into v_stock, v_prom from public.repuestos where id_repuesto_uuid = d.id_repuesto_uuid for update;
    -- Costo promedio ponderado:
    -- (unidades que había × su costo + unidades nuevas × costo nuevo) / total de unidades
    v_nuevo := case when v_stock <= 0 then d.costo_unitario
                    else round((v_stock * v_prom + d.cantidad * d.costo_unitario) / (v_stock + d.cantidad), 4) end;
    update public.repuestos set costo_promedio = v_nuevo, costo_ultimo = d.costo_unitario where id_repuesto_uuid = d.id_repuesto_uuid;
    perform public.inv__mov(d.id_repuesto_uuid, 'COMPRA', d.cantidad, 'Compra ' || c.numero_compra || ' - ' || c.proveedor,
                            d.costo_unitario, c.id_ot_uuid, p_id, null);
    v_res := v_res + public.inv__completar_reservas(d.id_repuesto_uuid);
    v_n := v_n + 1;
  end loop;
  update public.compras_inventario set estado = 'RECIBIDA', recibido_por = auth.uid(), recibido_email = public.inv__email(), fecha_recepcion = now()
   where id_compra = p_id;
  return jsonb_build_object('ya_recibida', false, 'productos', v_n, 'reservas_completadas', v_res);
end $function$;


/* ===================================================
 * 4. CONFIRMAR LO QUE SE USÓ EN LA OT
 * =================================================== */

-- El técnico indica cuántas unidades usó realmente (puede ser 0).
-- Se libera la reserva, se registra el consumo con su costo, se anota
-- el repuesto en la OT y lo que sobró vuelve a estar disponible.
CREATE OR REPLACE FUNCTION public.inv_consumir_reserva(p_id_reserva uuid, p_cantidad_usada integer, p_trabajador text, p_precio_venta numeric DEFAULT NULL::numeric, p_comision numeric DEFAULT NULL::numeric, p_observaciones text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare r record; v_ot record; p record; v_uso uuid; v_extra integer;
begin
  perform public.inv__exigir('ordenes', 'editar');
  if p_cantidad_usada is null or p_cantidad_usada < 0 then raise exception 'La cantidad usada no puede ser negativa'; end if;
  if coalesce(p_precio_venta, 0) < 0 or coalesce(p_comision, 0) < 0 then raise exception 'Precio y comisión no pueden ser negativos'; end if;

  select * into r from public.inventario_reservas where id_reserva = p_id_reserva;
  if not found then raise exception 'La reserva no existe'; end if;
  -- Bloqueo en orden fijo: primero la OT, después la reserva y el repuesto.
  select * into v_ot from public.ordenes_trabajo where id_ot_uuid = r.id_ot_uuid for update;
  select * into r from public.inventario_reservas where id_reserva = p_id_reserva for update;
  if r.estado <> 'ACTIVA' then raise exception 'El consumo de este repuesto ya se confirmó (%)', r.estado using errcode = '23505'; end if;
  if upper(btrim(v_ot.estado)) not in ('EN PROCESO','EN PAUSA','FINALIZADO') then
    raise exception 'El consumo se confirma con la OT EN PROCESO, EN PAUSA o FINALIZADO (estado actual: %)', v_ot.estado;
  end if;
  select * into p from public.repuestos where id_repuesto_uuid = r.id_repuesto_uuid for update;

  -- Si se usó más de lo reservado, la diferencia debe estar disponible.
  v_extra := p_cantidad_usada - r.cantidad_reservada;
  if v_extra > 0 and v_extra > p.stock_disponible then
    raise exception 'Stock insuficiente: reservadas %, disponibles % y se indicaron % usadas', r.cantidad_reservada, p.stock_disponible, p_cantidad_usada using errcode = '23514';
  end if;

  if r.cantidad_reservada > 0 then
    perform public.inv__mov(r.id_repuesto_uuid, 'LIBERACION', r.cantidad_reservada, 'Cierre de reserva ' || v_ot.numero_ot, null, r.id_ot_uuid, null, r.id_reserva);
  end if;
  if p_cantidad_usada > 0 then
    perform public.inv__mov(r.id_repuesto_uuid, 'CONSUMO', p_cantidad_usada, 'Consumo en ' || v_ot.numero_ot, p.costo_promedio, r.id_ot_uuid, null, r.id_reserva);
    v_uso := gen_random_uuid();
    insert into public.repuestos_utilizados_ot (id_repuesto_utilizado_uuid, id_ot_uuid, id_repuesto_uuid, descripcion, cantidad,
                                                costo_compra, precio_venta, trabajador, comision_trabajador, tipo_uso, observaciones)
    values (v_uso, r.id_ot_uuid, r.id_repuesto_uuid, p.nombre, p_cantidad_usada, p.costo_promedio,
            coalesce(p_precio_venta, p.precio_venta, 0), nullif(btrim(p_trabajador), ''), p_comision, 'STOCK', nullif(btrim(p_observaciones), ''));
  end if;
  update public.inventario_reservas set cantidad_reservada = 0, cantidad_consumida = p_cantidad_usada,
         estado = case when p_cantidad_usada > 0 then 'CONSUMIDA' else 'LIBERADA' end,
         costo_unitario_consumo = case when p_cantidad_usada > 0 then p.costo_promedio end,
         id_repuesto_utilizado_uuid = v_uso, fecha_cierre = now(), cerrado_por = auth.uid(), cerrado_email = public.inv__email()
   where id_reserva = p_id_reserva;
  -- Lo que sobró queda libre: se ofrece a las OT que esperan.
  perform public.inv__completar_reservas(r.id_repuesto_uuid);
  return jsonb_build_object('consumido', p_cantidad_usada, 'liberado', greatest(r.cantidad_reservada - p_cantidad_usada, 0),
                            'costo_unitario', p.costo_promedio);
end $function$;


/* ===================================================
 * 5. OT ANULADA O ENTREGADA (se ejecutan solas al cambiar
 *    el estado de la OT, mediante triggers)
 * =================================================== */

-- Libera todas las reservas activas de una OT.
CREATE OR REPLACE FUNCTION public.inv__liberar_ot(p_ot uuid, p_motivo text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare r record; n integer := 0;
begin
  for r in select rs.id_reserva, rs.id_repuesto_uuid, rs.cantidad_reservada
             from public.inventario_reservas rs where rs.id_ot_uuid = p_ot and rs.estado = 'ACTIVA'
            order by rs.id_repuesto_uuid for update loop
    perform 1 from public.repuestos where id_repuesto_uuid = r.id_repuesto_uuid for update;
    if r.cantidad_reservada > 0 then
      perform public.inv__mov(r.id_repuesto_uuid, 'LIBERACION', r.cantidad_reservada, p_motivo, null, p_ot, null, r.id_reserva);
    end if;
    update public.inventario_reservas set cantidad_reservada = 0, estado = 'LIBERADA', fecha_cierre = now(),
           cerrado_por = auth.uid(), cerrado_email = public.inv__email()
     where id_reserva = r.id_reserva;
    perform public.inv__completar_reservas(r.id_repuesto_uuid);
    n := n + 1;
  end loop;
  return n;
end $function$;

-- Trigger: cuando una OT pasa a ANULADO, devuelve sus repuestos reservados.
CREATE OR REPLACE FUNCTION public.inv__ot_anulada()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if upper(btrim(new.estado)) = 'ANULADO' and upper(btrim(coalesce(old.estado, ''))) <> 'ANULADO' then
    perform public.inv__liberar_ot(new.id_ot_uuid, 'OT ' || new.numero_ot || ' anulada');
  end if;
  return null;
end $function$;

-- Trigger: no deja ENTREGAR una OT si quedan reservas sin confirmar.
CREATE OR REPLACE FUNCTION public.inv__ot_estado()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if tg_op = 'UPDATE' and new.estado is distinct from old.estado then
    if upper(btrim(new.estado)) = 'ENTREGADO' and exists (select 1 from public.inventario_reservas where id_ot_uuid = new.id_ot_uuid and estado = 'ACTIVA') then
      raise exception 'Antes de entregar, confirme en la OT el consumo de los repuestos reservados (o indique 0 si no se usaron)' using errcode = '23514';
    end if;
  end if;
  return new;
end $function$;


/* ===================================================
 * 6. AJUSTE MANUAL DE STOCK
 * =================================================== */

-- Ajuste positivo, negativo o devolución, con motivo obligatorio.
-- p_clave hace que la operación sea repetible sin duplicar: si llega
-- dos veces la misma clave (doble clic), la segunda no hace nada.
CREATE OR REPLACE FUNCTION public.inv_ajustar(p_clave uuid, p_id_repuesto uuid, p_tipo text, p_cantidad integer, p_motivo text, p_id_ot uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare p record;
begin
  perform public.inv__exigir('inventario', 'editar');
  if p_clave is null then raise exception 'Falta la clave de la operación'; end if;
  if p_tipo not in ('AJUSTE_POSITIVO','AJUSTE_NEGATIVO','DEVOLUCION') then raise exception 'Tipo de ajuste inválido: %', p_tipo; end if;
  if p_cantidad is null or p_cantidad <= 0 then raise exception 'La cantidad debe ser mayor que cero'; end if;
  if nullif(btrim(p_motivo), '') is null then raise exception 'El motivo es obligatorio'; end if;
  perform pg_advisory_xact_lock(hashtextextended('inv_ajuste:' || p_clave::text, 0));
  if exists (select 1 from public.movimientos_inventario where clave_operacion = p_clave) then return; end if;
  select * into p from public.repuestos where id_repuesto_uuid = p_id_repuesto for update;
  if not found then raise exception 'El producto no existe'; end if;
  -- No se puede bajar el stock por debajo de lo que ya está reservado.
  if p_tipo = 'AJUSTE_NEGATIVO' and p_cantidad > p.stock_disponible then
    raise exception 'No se puede: quedarían menos unidades que las reservadas (disponible %, reservado %)', p.stock_disponible, p.stock_reservado using errcode = '23514';
  end if;
  perform public.inv__mov(p_id_repuesto, p_tipo, p_cantidad, btrim(p_motivo), p.costo_promedio, p_id_ot, null, null, p_clave);
  if p_tipo <> 'AJUSTE_NEGATIVO' then perform public.inv__completar_reservas(p_id_repuesto); end if;
end $function$;
