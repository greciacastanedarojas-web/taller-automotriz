/*****************************************************
 * SINCRONIZACIÓN DE COTIZACIONES: AppSheet → Supabase
 * Taller automotriz · Google Apps Script
 *
 * Qué hace:
 * 1. Lee las cotizaciones registradas en AppSheet (hoja "cotizacion")
 *    y su detalle (hoja "detalle").
 * 2. Por cada cotización marcada para enviar (ENVIAR = TRUE):
 *    - busca o crea el cliente (por número de documento);
 *    - busca o crea el vehículo (por placa);
 *    - registra la cotización y su detalle en Supabase;
 *    - genera el PDF desde una plantilla de Google Docs;
 *    - lo envía por correo.
 * 3. Si una cotización falla, deja una nota en la fila con el motivo
 *    y sigue con las demás.
 *
 * Seguridad:
 * - La URL y la clave de Supabase NO están en el código: se leen de
 *   las Propiedades del script (Configuración del proyecto).
 * - Los IDs de Drive y el correo están reemplazados por marcadores.
 *
 * Versión para portafolio: sin datos reales.
 *****************************************************/


/*****************************************************
 * CONFIGURACIÓN
 *****************************************************/

const PROPS = PropertiesService.getScriptProperties();
const SUPABASE_URL = PROPS.getProperty("SUPABASE_URL");
const SUPABASE_KEY = PROPS.getProperty("SUPABASE_KEY");

const PLANTILLA_DOC_ID = "REEMPLAZAR_CON_ID_DE_PLANTILLA";
const CARPETA_PDF_ID = "REEMPLAZAR_CON_ID_DE_CARPETA";
const CORREO_DESTINO = "REEMPLAZAR_CON_CORREO";


/*****************************************************
 * DIAGNÓSTICO
 *****************************************************/

/** Comprueba que el script puede leer la tabla de clientes. */
function probarConexionSupabase() {
  const url = SUPABASE_URL + "/rest/v1/clientes";
  const opciones = {
    method: "get",
    headers: { apikey: SUPABASE_KEY },
    muteHttpExceptions: true
  };
  const respuesta = UrlFetchApp.fetch(url, opciones);
  Logger.log(respuesta.getContentText());
}


/*****************************************************
 * CLIENTES
 * Regla: un cliente se identifica por su número de documento.
 *****************************************************/

function insertarCliente(nombre, tipoDocumento, numeroDocumento, telefono) {
  const url = SUPABASE_URL + "/rest/v1/clientes";
  const datos = {
    nombre: nombre,
    tipo_documento: tipoDocumento,
    numero_documento: numeroDocumento,
    telefono: telefono
  };
  const opciones = {
    method: "post",
    contentType: "application/json",
    headers: {
      apikey: SUPABASE_KEY,
      Prefer: "return=representation" // Supabase devuelve el registro creado (con su ID)
    },
    payload: JSON.stringify(datos)
  };
  const respuesta = UrlFetchApp.fetch(url, opciones);
  return JSON.parse(respuesta.getContentText());
}

function buscarClientePorDocumento(numeroDocumento) {
  const url = SUPABASE_URL +
    "/rest/v1/clientes?numero_documento=eq." +
    encodeURIComponent(numeroDocumento);
  const opciones = {
    method: "get",
    headers: { apikey: SUPABASE_KEY },
    muteHttpExceptions: true
  };
  const data = JSON.parse(UrlFetchApp.fetch(url, opciones).getContentText());
  return data.length > 0 ? data[0] : null;
}

/** Evita clientes duplicados: si ya existe, lo reutiliza. */
function obtenerOCrearCliente(nombre, tipoDocumento, numeroDocumento, telefono) {
  const cliente = buscarClientePorDocumento(numeroDocumento);
  if (cliente) return cliente;
  return insertarCliente(nombre, tipoDocumento, numeroDocumento, telefono)[0];
}


/*****************************************************
 * VEHÍCULOS
 * Regla: un vehículo se identifica por su placa.
 *****************************************************/

function insertarVehiculo(idCliente, placa, marca, modelo, anio, kilometraje) {
  const url = SUPABASE_URL + "/rest/v1/vehiculos";
  const datos = {
    id_cliente: idCliente,
    placa: placa,
    marca: marca,
    modelo: modelo,
    anio: anio,
    kilometraje: kilometraje
  };
  const opciones = {
    method: "post",
    contentType: "application/json",
    headers: { apikey: SUPABASE_KEY, Prefer: "return=representation" },
    payload: JSON.stringify(datos)
  };
  return JSON.parse(UrlFetchApp.fetch(url, opciones).getContentText());
}

function buscarVehiculoPorPlaca(placa) {
  const url = SUPABASE_URL +
    "/rest/v1/vehiculos?placa=eq." +
    encodeURIComponent(placa);
  const opciones = {
    method: "get",
    headers: { apikey: SUPABASE_KEY },
    muteHttpExceptions: true
  };
  const data = JSON.parse(UrlFetchApp.fetch(url, opciones).getContentText());
  return data.length > 0 ? data[0] : null;
}

/** Evita vehículos duplicados: si la placa ya existe, lo reutiliza. */
function obtenerOCrearVehiculo(idCliente, placa, marca, modelo, anio, kilometraje) {
  const vehiculo = buscarVehiculoPorPlaca(placa);
  if (vehiculo) return vehiculo;
  return insertarVehiculo(idCliente, placa, marca, modelo, anio, kilometraje)[0];
}


/*****************************************************
 * COTIZACIONES
 *****************************************************/

/** Calcula el siguiente número correlativo: COT-000001, COT-000002… */
function obtenerSiguienteNumeroCotizacion() {
  const url = SUPABASE_URL +
    "/rest/v1/cotizaciones?select=numero_cotizacion&order=id_cotizacion.desc&limit=1";
  const opciones = {
    method: "get",
    headers: { apikey: SUPABASE_KEY },
    muteHttpExceptions: true
  };
  const data = JSON.parse(UrlFetchApp.fetch(url, opciones).getContentText());

  if (data.length === 0) return "COT-000001";

  const ultimo = data[0].numero_cotizacion;
  const numero = parseInt(ultimo.replace("COT-", ""), 10) + 1;
  return "COT-" + ("000000" + numero).slice(-6);
}

function insertarCotizacion(idCliente, idVehiculo, incluyeIGV, subtotal, igv, total, observaciones) {
  const url = SUPABASE_URL + "/rest/v1/cotizaciones";
  const datos = {
    numero_cotizacion: obtenerSiguienteNumeroCotizacion(),
    id_cliente: idCliente,
    id_vehiculo: idVehiculo,
    incluye_igv: incluyeIGV,
    subtotal: subtotal,
    igv: igv,
    total: total,
    observaciones: observaciones
  };
  const opciones = {
    method: "post",
    contentType: "application/json",
    headers: { apikey: SUPABASE_KEY, Prefer: "return=representation" },
    payload: JSON.stringify(datos)
  };
  return JSON.parse(UrlFetchApp.fetch(url, opciones).getContentText())[0];
}

/** Cotización ya registrada en Supabase (por su número), o null. */
function buscarCotizacionPorNumero(numero) {
  const url = SUPABASE_URL + "/rest/v1/cotizaciones?numero_cotizacion=eq." +
    encodeURIComponent(numero) + "&limit=1";
  const respuesta = UrlFetchApp.fetch(url, {
    method: "get",
    headers: { apikey: SUPABASE_KEY },
    muteHttpExceptions: true
  });
  const data = JSON.parse(respuesta.getContentText());
  return Array.isArray(data) && data.length > 0 ? data[0] : null;
}


/*****************************************************
 * DETALLE DE COTIZACIÓN
 * Cada línea es un SERVICIO o un PRODUCTO (repuesto).
 *****************************************************/

function insertarDetalle(idCotizacion, tipoItem, descripcion, cantidad, precioUnitario, importe) {
  const url = SUPABASE_URL + "/rest/v1/detalle_cotizacion";
  const datos = {
    id_cotizacion: idCotizacion,
    tipo_item: tipoItem,
    descripcion: descripcion,
    cantidad: cantidad,
    precio_unitario: precioUnitario,
    importe: importe
  };
  const opciones = {
    method: "post",
    contentType: "application/json",
    headers: { apikey: SUPABASE_KEY, Prefer: "return=representation" },
    payload: JSON.stringify(datos)
  };
  return JSON.parse(UrlFetchApp.fetch(url, opciones).getContentText())[0];
}


/*****************************************************
 * PROCESO PRINCIPAL
 *****************************************************/

function procesarCotizacionesPendientes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cotSheet = ss.getSheetByName("cotizacion");
  const detSheet = ss.getSheetByName("detalle");

  const cotData = cotSheet.getDataRange().getValues();
  const detData = detSheet.getDataRange().getValues();
  const cotHeaders = cotData[0];
  const detHeaders = detData[0];

  // Las columnas se ubican por su nombre, no por su posición:
  // si alguien mueve una columna en la hoja, el script sigue funcionando.
  const colNumeroCot = cotHeaders.indexOf("NUMERO_COTIZACION") + 1;
  const colEnviar = cotHeaders.indexOf("ENVIAR") + 1;
  const colIdcot = cotHeaders.indexOf("IDCOT") + 1;
  const colAnio = cotHeaders.indexOf("ANIO") + 1;

  if (!SUPABASE_KEY) {
    console.error("Falta la clave de Supabase en Propiedades del script > SUPABASE_KEY");
    return;
  }

  for (let i = 1; i < cotData.length; i++) {
    const fila = convertirFilaAObjeto(cotHeaders, cotData[i]);

    if (String(fila.ENVIAR).toUpperCase() !== "TRUE") continue;

    const idcot = String(fila.IDCOT || "").trim();
    const nroDocumento = String(fila.NRO_DOCUMENTO || "").trim();

    if (!idcot || !nroDocumento) {
      Logger.log("Fila omitida por falta de IDCOT o NRO_DOCUMENTO. Fila: " + (i + 1));
      continue;
    }

    // Cada cotización se procesa por separado: si una falla (por ejemplo, un
    // vehículo sin año), se anota en la hoja y se continúa con las demás.
    try {
      const detalles = detData
        .slice(1)
        .map(row => convertirFilaAObjeto(detHeaders, row))
        .filter(det => String(det.IDCOT || "").trim() === idcot);

      let cotizacion;
      const numeroYaAsignado = String(fila.NUMERO_COTIZACION || "").trim();

      if (numeroYaAsignado) {
        // Ya se registró en un intento anterior: NO se vuelve a crear (evita duplicados).
        // Solo falta generar el PDF y enviar el correo.
        cotizacion = buscarCotizacionPorNumero(numeroYaAsignado);
        if (!cotizacion) throw new Error("La cotización " + numeroYaAsignado + " no está en Supabase.");
      } else {
        const cliente = obtenerOCrearCliente("Cliente " + nroDocumento, "DNI/RUC", nroDocumento, "");

        const vehiculo = obtenerOCrearVehiculo(
          cliente.id_cliente,
          String(fila.PLACA || "").trim(),
          String(fila.MARCA || "").trim(),
          String(fila.MODELO || "").trim(),
          Number(fila.ANIO) || null,
          Number(fila.KILOMETRAJE) || 0
        );

        cotizacion = insertarCotizacion(
          cliente.id_cliente,
          vehiculo.id_vehiculo,
          Boolean(fila.INCLUYE_IGV),
          Number(fila.SUBTOTAL) || 0,
          Number(fila.IGV) || 0,
          Number(fila.TOTAL) || 0,
          String(fila.OBSERVACIONES || "")
        );

        detalles.forEach(det => {
          insertarDetalle(
            cotizacion.id_cotizacion,
            String(det.TIPO_ITEM || "").trim(),
            String(det.DESCRIPCION || "").trim(),
            Number(det.CANTIDAD) || 0,
            Number(det.PRECIO_UNITARIO) || 0,
            Number(det.IMPORTE) || 0
          );
        });

        // El número se guarda en la hoja apenas la cotización existe en Supabase,
        // para no duplicarla si después falla el PDF o el correo.
        cotSheet.getRange(i + 1, colNumeroCot).setValue(cotizacion.numero_cotizacion);
        SpreadsheetApp.flush();
      }

      const archivoPDF = generarPdfCotizacion(cotizacion, fila, detalles);
      enviarCorreoCotizacion(archivoPDF, cotizacion, fila);

      // Se marca como enviada recién después de enviar el correo.
      cotSheet.getRange(i + 1, colEnviar).setValue(false);
      marcarErrorCotizacion(cotSheet, i + 1, colIdcot, colAnio, "");

      Logger.log("Cotización procesada con PDF y correo: " + cotizacion.numero_cotizacion);
    } catch (e) {
      const mensaje = String((e && e.message) || e);
      marcarErrorCotizacion(cotSheet, i + 1, colIdcot, colAnio, mensaje);
      console.error("Cotización " + idcot + " (fila " + (i + 1) + "): " + mensaje);
    }
  }
}

/**
 * Deja una nota en la fila con el motivo del error, para que el trabajador
 * lo corrija en AppSheet. Si falta el año, la nota va en la celda ANIO.
 * Con mensaje vacío, quita las notas.
 */
function marcarErrorCotizacion(hoja, fila, colIdcot, colAnio, mensaje) {
  if (!mensaje) {
    [colAnio, colIdcot].forEach(c => {
      if (c > 0 && hoja.getRange(fila, c).getNote()) hoja.getRange(fila, c).setNote("");
    });
    return;
  }
  const faltaAnio = /anio/i.test(mensaje);
  const celda = hoja.getRange(fila, faltaAnio && colAnio > 0 ? colAnio : Math.max(colIdcot, 1));
  const texto = faltaAnio
    ? "No se pudo enviar al SaaS: falta el AÑO del vehículo. Complételo en AppSheet."
    : "No se pudo enviar al SaaS: " + mensaje.slice(0, 300);
  if (celda.getNote() !== texto) celda.setNote(texto);
}

/** Convierte una fila de la hoja en un objeto { NOMBRE_COLUMNA: valor }. */
function convertirFilaAObjeto(headers, row) {
  const obj = {};
  headers.forEach((header, index) => {
    obj[String(header).trim()] = row[index];
  });
  return obj;
}


/*****************************************************
 * PDF Y CORREO
 *****************************************************/

/** Copia la plantilla, reemplaza los marcadores <<...>> y la guarda como PDF. */
function generarPdfCotizacion(cotizacion, fila, detalles) {
  const nombreArchivo = cotizacion.numero_cotizacion + "_" + fila.PLACA;
  const copia = DriveApp.getFileById(PLANTILLA_DOC_ID).makeCopy(nombreArchivo);
  const doc = DocumentApp.openById(copia.getId());
  const body = doc.getBody();

  let detalleTexto = "";
  detalles.forEach(det => {
    detalleTexto += det.CANTIDAD + "  " + det.DESCRIPCION +
      "  S/ " + Number(det.IMPORTE).toFixed(2) + "\n";
  });

  body.replaceText("<<NUMERO_COTIZACION>>", cotizacion.numero_cotizacion);
  body.replaceText("<<FECHA>>", Utilities.formatDate(new Date(fila.FECHA), "America/Lima", "dd/MM/yyyy"));
  body.replaceText("<<NRO_DOCUMENTO>>", String(fila.NRO_DOCUMENTO || ""));
  body.replaceText("<<PLACA>>", String(fila.PLACA || ""));
  body.replaceText("<<MARCA>>", String(fila.MARCA || ""));
  body.replaceText("<<MODELO>>", String(fila.MODELO || ""));
  body.replaceText("<<DETALLES>>", detalleTexto);
  body.replaceText("<<SUBTOTAL>>", Number(fila.SUBTOTAL || 0).toFixed(2));
  body.replaceText("<<IGV>>", Number(fila.IGV || 0).toFixed(2));
  body.replaceText("<<TOTAL>>", Number(fila.TOTAL || 0).toFixed(2));
  doc.saveAndClose();

  const pdf = copia.getAs(MimeType.PDF).setName(nombreArchivo + ".pdf");
  const archivoPDF = DriveApp.getFolderById(CARPETA_PDF_ID).createFile(pdf);
  copia.setTrashed(true); // la copia de trabajo en Docs ya no se necesita

  return archivoPDF;
}

function enviarCorreoCotizacion(archivoPDF, cotizacion, fila) {
  GmailApp.sendEmail(
    CORREO_DESTINO,
    "Cotización " + cotizacion.numero_cotizacion + " - " + fila.PLACA,
    "Adjunto se envía la cotización " + cotizacion.numero_cotizacion +
      " del vehículo de placa " + fila.PLACA + ".",
    { attachments: [archivoPDF.getBlob()], name: "Taller automotriz" }
  );
}
