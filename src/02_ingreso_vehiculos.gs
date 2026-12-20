/*****************************************************
 * INFORME DE INGRESO DE VEHÍCULOS
 * Taller automotriz · Google Apps Script
 *
 * Qué hace:
 * Cuando el taller registra en AppSheet el ingreso de un vehículo,
 * este proceso (que corre cada cierto tiempo con un activador):
 *   1. toma la siguiente fila nueva de la hoja de INGRESOS;
 *   2. verifica que el cliente y el vehículo existan;
 *   3. le asigna un número de ingreso;
 *   4. genera el PDF del informe (o reutiliza el que ya existe);
 *   5. lo sincroniza con la base de datos (una sola vez);
 *   6. envía el informe por correo (una sola vez);
 *   7. recién entonces marca la fila como procesada.
 *
 * Decisiones de diseño:
 * - LockService: si dos ejecuciones coinciden, la segunda se detiene,
 *   así no se procesa dos veces el mismo ingreso.
 * - Cada paso es "repetible sin duplicar": si algo falla a la mitad,
 *   el siguiente intento reutiliza lo que ya se hizo (PDF, base de
 *   datos, correo) y continúa desde donde quedó.
 * - Una fila por ejecución, para no gastar la cuota diaria de
 *   llamadas externas de Google (UrlFetchApp).
 * - Si una fila tiene un problema, el proceso no la salta: se detiene
 *   en ella para que no quede ningún ingreso sin informe.
 *
 * Las funciones de apoyo (CONFIG, generarPdfIngreso_,
 * sincronizarIngresoSupabase_, enviarInformePorCorreo_, los
 * marcadores de "ya sincronizado" / "ya enviado", etc.) están en
 * otros archivos del proyecto. Las claves y URLs se leen de las
 * Propiedades del script; no están en el código.
 *
 * Versión para portafolio: sin datos reales.
 *****************************************************/


/*****************************************************
 * PROCESO PRINCIPAL
 *****************************************************/

function procesarInformesDeIngreso() {

  // Candado: solo una ejecución a la vez (espera hasta 30 s).
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    console.log('Ya existe otra ejecución procesando informes.');
    return;
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const hojaClientes  = obtenerHoja_(ss, CONFIG.SHEET_CLIENTES);
    const hojaVehiculos = obtenerHoja_(ss, CONFIG.SHEET_VEHICULOS);
    const hojaIngresos  = obtenerHoja_(ss, CONFIG.SHEET_INGRESOS);

    const tablaClientes  = leerTabla_(hojaClientes);
    const tablaVehiculos = leerTabla_(hojaVehiculos);
    const tablaIngresos  = leerTabla_(hojaIngresos);

    // Índices para encontrar rápido un cliente o vehículo por su ID.
    const clientesPorId  = crearIndice_(tablaClientes.filas, 'ID_CLIENTE');
    const vehiculosPorId = crearIndice_(tablaVehiculos.filas, 'ID_VEHICULO');

    const encabezados = tablaIngresos.encabezados;
    const indiceNumeroIngreso = encabezados.indexOf('NUMERO_INGRESO');
    const indiceUrlPdf = encabezados.indexOf('URL_PDF');

    if (indiceNumeroIngreso === -1) {
      throw new Error('La hoja INGRESOS no tiene la columna NUMERO_INGRESO.');
    }
    if (indiceUrlPdf === -1) {
      throw new Error('La hoja INGRESOS no tiene la columna URL_PDF.');
    }

    // ------------------------------------------------------
    // CONTROL DE NUEVOS REGISTROS
    // Solo se procesan filas agregadas después de la última
    // fila confirmada como procesada correctamente.
    // ------------------------------------------------------
    const ultimaFilaProcesada = obtenerUltimaFilaProcesada_();
    const primeraFilaNueva = Math.max(2, ultimaFilaProcesada + 1);
    const indiceFila = primeraFilaNueva - 2; // fila 2 de la hoja = posición 0

    if (indiceFila < 0 || indiceFila >= tablaIngresos.filas.length) {
      console.log('NO HAY NUEVOS INGRESOS PARA PROCESAR.');
      return;
    }

    // ------------------------------------------------------
    // SOLO UNA FILA POR EJECUCIÓN
    // Si hay varias filas nuevas, la siguiente ejecución
    // toma la que sigue.
    // ------------------------------------------------------
    const ingreso = tablaIngresos.filas[indiceFila];
    const filaSheet = indiceFila + 2;
    const idIngreso = limpiarTexto_(ingreso.ID_INGRESO);

    if (!idIngreso) {
      console.log('Fila ' + filaSheet + ' sin ID_INGRESO. ' +
                  'Se detiene el ciclo para no saltar registros.');
      return;
    }

    console.log('INICIO: fila ' + filaSheet + ', ingreso ' + idIngreso);

    // ------------------------------------------------------
    // CLIENTE Y VEHÍCULO
    // El ingreso debe apuntar a un cliente y un vehículo existentes.
    // ------------------------------------------------------
    const idCliente = limpiarTexto_(ingreso.ID_CLIENTE);
    if (!idCliente) throw new Error('No tiene ID_CLIENTE.');

    const cliente = clientesPorId[idCliente];
    if (!cliente) throw new Error('No se encontró el cliente ' + idCliente + ' en CLIENTES.');

    const idVehiculo = limpiarTexto_(ingreso.ID_VEHICULO);
    if (!idVehiculo) throw new Error('No tiene ID_VEHICULO.');

    const vehiculo = vehiculosPorId[idVehiculo];
    if (!vehiculo) throw new Error('No se encontró el vehículo ' + idVehiculo + ' en VEHICULOS.');

    // ------------------------------------------------------
    // NÚMERO DE INGRESO
    // Se asigna una sola vez y queda guardado en la hoja.
    // ------------------------------------------------------
    let numeroIngreso = limpiarTexto_(ingreso.NUMERO_INGRESO);
    if (!numeroIngreso) {
      numeroIngreso = obtenerSiguienteNumeroIngreso_(tablaIngresos.filas);
      hojaIngresos.getRange(filaSheet, indiceNumeroIngreso + 1).setValue(numeroIngreso);
      ingreso.NUMERO_INGRESO = numeroIngreso;
    }

    console.log('PROCESANDO: ' + numeroIngreso +
                ' | CLIENTE: ' + obtenerNombreCliente_(cliente) +
                ' | PLACA: ' + limpiarTexto_(vehiculo.PLACA));

    // ------------------------------------------------------
    // PDF
    // Si ya existe, se reutiliza: no se genera otro.
    // ------------------------------------------------------
    let urlPdf = limpiarTexto_(ingreso.URL_PDF);
    if (urlPdf) {
      console.log('PDF EXISTENTE -> SE REUTILIZA');
    } else {
      urlPdf = generarPdfIngreso_(ingreso, cliente, vehiculo, numeroIngreso);
      hojaIngresos.getRange(filaSheet, indiceUrlPdf + 1).setValue(urlPdf);
      ingreso.URL_PDF = urlPdf;
      console.log('URL_PDF GUARDADA EN SHEETS');
    }

    // ------------------------------------------------------
    // BASE DE DATOS
    // Solo se sincroniza si este ingreso no está marcado
    // como sincronizado.
    // ------------------------------------------------------
    if (!ingresoSupabaseMarcado_(idIngreso)) {
      sincronizarIngresoSupabase_(ingreso, cliente, vehiculo, numeroIngreso);
      marcarIngresoSupabase_(idIngreso);
      console.log('BASE DE DATOS -> SINCRONIZACIÓN CONFIRMADA');
    } else {
      console.log('BASE DE DATOS -> YA ESTABA SINCRONIZADO');
    }

    // ------------------------------------------------------
    // CORREO
    // Se envía una sola vez.
    // ------------------------------------------------------
    if (!correoMarcadoComoEnviado_(idIngreso)) {
      enviarInformePorCorreo_(ingreso, cliente, vehiculo, numeroIngreso, urlPdf);
      marcarCorreoComoEnviado_(idIngreso);
      console.log('CORREO -> ENVIADO Y MARCADO');
    } else {
      console.log('CORREO -> YA ESTABA ENVIADO');
    }

    // ------------------------------------------------------
    // FILA COMPLETAMENTE PROCESADA
    // Se marca al final: si algo falló antes, la próxima
    // ejecución vuelve a intentar esta misma fila.
    // ------------------------------------------------------
    marcarUltimaFilaProcesada_(filaSheet);
    console.log('INGRESO PROCESADO CORRECTAMENTE: ' + numeroIngreso +
                ' (fila ' + filaSheet + ')');

  } catch (error) {
    console.error('ERROR PROCESANDO INGRESO: ' + error.message);

  } finally {
    lock.releaseLock(); // el candado se libera siempre, aunque haya error
  }
}


/*****************************************************
 * FUNCIONES DE APOYO
 *****************************************************/

/** Devuelve la hoja con ese nombre o avisa claramente si no existe. */
function obtenerHoja_(ss, nombre) {
  const hoja = ss.getSheetByName(nombre);
  if (!hoja) throw new Error('No existe la hoja: ' + nombre);
  return hoja;
}

/**
 * Lee una hoja completa y la convierte en
 * { encabezados: [...], filas: [ { COLUMNA: valor }, ... ] }.
 * Así el código usa nombres de columna, no posiciones.
 */
function leerTabla_(hoja) {
  const datos = hoja.getDataRange().getValues();
  if (!datos || datos.length === 0) {
    return { encabezados: [], filas: [] };
  }

  const encabezados = datos[0].map(function (campo) {
    return String(campo).trim();
  });

  const filas = [];
  for (let i = 1; i < datos.length; i++) {
    const fila = {};
    for (let j = 0; j < encabezados.length; j++) {
      fila[encabezados[j]] = datos[i][j];
    }
    filas.push(fila);
  }

  return { encabezados: encabezados, filas: filas };
}
