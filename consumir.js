/**
 * consumir.js
 *
 * Script listo para copiar y pegar en el sitio web de una parroquia.
 * Obtiene las Lecturas Católicas Diarias desde jsDelivr (con respaldo local)
 * y las muestra en el DOM.
 *
 * Uso típico en el HTML de la parroquia:
 *
 *   <div id="lectura-santo"></div>
 *   <div id="lectura-color"></div>
 *   <div id="lectura-primera"></div>
 *   <div id="lectura-salmo"></div>
 *   <div id="lectura-segunda"></div>
 *   <div id="lectura-evangelio"></div>
 *   <div id="lectura-reflexion"></div>
 *   <a id="lectura-enlace-completo"></a>
 *   <div id="lectura-texto-completo"></div>
 *   <script src="consumir.js"></script>
 *
 * Nota sobre el texto completo: el campo "texto" de cada lectura llega
 * siempre vacío desde el JSON (ver README, sección "Fuentes y licencia").
 * Este repositorio nunca guarda ni redistribuye texto bíblico con derechos
 * de autor. En su lugar, este script trae el texto EN VIVO (en cada carga
 * de página, sin guardarlo nunca) desde el feed RSS oficial en español de
 * la USCCB (Leccionario, "utilizado con permiso"), que la propia USCCB
 * autoriza mostrar en sitios de terceros sin pedir permiso, siempre que el
 * sitio no condicione el acceso a un pago. Si esa fuente no responde, el
 * script cae de vuelta al enlace a Vatican News (ver más abajo).
 *
 * Aviso técnico: el feed de USCCB no habilita CORS, así que el navegador
 * bloquea el fetch directo desde el dominio de la parroquia. Este script
 * usa un proxy CORS público (allorigins.win) para esquivarlo. Es una
 * dependencia de un tercero gratuito, no garantizado: puede ser lento,
 * fallar o desaparecer. Si eso ocurre, cambia PROXY_CORS por tu propio
 * proxy (ver README) o simplemente deja que el script use el enlace de
 * respaldo a Vatican News, que no depende de ningún proxy.
 */

// --- CONFIGURACIÓN ---------------------------------------------------------

// Sustituye [usuario] por el usuario u organización real de GitHub.
const USUARIO_GITHUB = '[usuario]';
const REPO_GITHUB = 'lecturas-diarias';
const RAMA = 'main';

// Feed RSS oficial de la USCCB con las lecturas diarias en español,
// texto completo, "utilizado con permiso" del Leccionario oficial.
const URL_RSS_USCCB = 'https://bible.usccb.org/es/lecturas.rss';

// Proxy CORS público usado solo para esquivar la falta de cabeceras CORS
// del feed de USCCB. Sustitúyelo por tu propio proxy si necesitas más
// fiabilidad (ver aviso técnico en la cabecera de este archivo).
const PROXY_CORS = 'https://api.allorigins.win/raw?url=';

// --- FUNCIONES DE FECHA -----------------------------------------------------

/**
 * Devuelve la fecha de hoy en formato "YYYY-MM-DD" (horario local).
 */
function obtenerFechaDeHoy() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

// --- OBTENCIÓN DE DATOS ------------------------------------------------------

/**
 * Construye la URL de jsDelivr para el mes/año de una fecha "YYYY-MM-DD" dada.
 */
function construirUrlCdn(fechaISO) {
  const [anio, mes] = fechaISO.split('-');
  return `https://cdn.jsdelivr.net/gh/${USUARIO_GITHUB}/${REPO_GITHUB}@${RAMA}/data/${anio}/${mes}.json`;
}

/**
 * Construye la ruta local de respaldo para el mes/año de una fecha "YYYY-MM-DD" dada.
 * Útil si el sitio parroquial aloja una copia del repositorio.
 */
function construirUrlLocal(fechaISO) {
  const [anio, mes] = fechaISO.split('-');
  return `/data/${anio}/${mes}.json`;
}

/**
 * Hace fetch del JSON mensual desde jsDelivr. Si falla (sin conexión, CDN caído,
 * mes aún no publicado, etc.), intenta el respaldo local /data/AAAA/MM.json.
 * Devuelve el objeto { mes, dias } o lanza un error si ambas fuentes fallan.
 */
async function obtenerDatosMes(fechaISO) {
  const urlCdn = construirUrlCdn(fechaISO);

  try {
    const respuesta = await fetch(urlCdn);
    if (!respuesta.ok) throw new Error(`Respuesta HTTP no válida: ${respuesta.status}`);
    return await respuesta.json();
  } catch (errorCdn) {
    console.warn('No se pudo obtener el JSON desde jsDelivr, probando respaldo local:', errorCdn.message);

    const urlLocal = construirUrlLocal(fechaISO);
    try {
      const respuestaLocal = await fetch(urlLocal);
      if (!respuestaLocal.ok) throw new Error(`Respuesta HTTP no válida: ${respuestaLocal.status}`);
      return await respuestaLocal.json();
    } catch (errorLocal) {
      throw new Error(
        `No se pudieron obtener las lecturas ni desde jsDelivr ni desde el respaldo local: ${errorLocal.message}`
      );
    }
  }
}

/**
 * Devuelve el objeto completo del día para una fecha "YYYY-MM-DD" dada,
 * o null si esa fecha no existe en los datos del mes.
 */
async function getReadingByDate(fechaISO) {
  const datosMes = await obtenerDatosMes(fechaISO);
  const dia = datosMes.dias.find((d) => d.fecha === fechaISO);
  return dia || null;
}

/**
 * Construye el enlace a la página oficial de Vatican News con el texto
 * completo de las lecturas del día (fuente gratuita de la Santa Sede).
 * Se enlaza en vez de copiar el texto para no redistribuir traducciones
 * bíblicas con derechos de autor.
 */
function construirEnlaceEvangelioVaticanNews(fechaISO) {
  const [anio, mes, dia] = fechaISO.split('-');
  return `https://www.vaticannews.va/es/evangelio-de-hoy/${anio}/${mes}/${dia}.html`;
}

/**
 * Construye el sufijo "MMDDAA.cfm" que la USCCB usa para identificar cada
 * día en los enlaces de su feed RSS, a partir de una fecha "YYYY-MM-DD".
 */
function construirSufijoFechaUSCCB(fechaISO) {
  const [anio, mes, dia] = fechaISO.split('-');
  return `${mes}${dia}${anio.slice(2)}.cfm`;
}

/**
 * Descarga el feed RSS en español de la USCCB (a través del proxy CORS) y
 * devuelve { tituloDia, descripcionHtml } del día pedido, o null si esa
 * fecha no aparece en el feed (el feed solo cubre unos pocos días).
 * Lanza un error si el feed o el proxy no responden.
 */
async function obtenerLecturaCompletaUSCCB(fechaISO) {
  const respuesta = await fetch(PROXY_CORS + encodeURIComponent(URL_RSS_USCCB));
  if (!respuesta.ok) throw new Error(`Respuesta HTTP no válida: ${respuesta.status}`);

  const xmlTexto = await respuesta.text();
  const xml = new DOMParser().parseFromString(xmlTexto, 'application/xml');

  if (xml.querySelector('parsererror')) {
    throw new Error('No se pudo interpretar el feed RSS de la USCCB.');
  }

  const sufijo = construirSufijoFechaUSCCB(fechaISO);
  const item = Array.from(xml.querySelectorAll('item')).find((it) => {
    const enlace = it.querySelector('link');
    return enlace && enlace.textContent.includes(sufijo);
  });

  if (!item) return null;

  return {
    tituloDia: item.querySelector('title').textContent,
    descripcionHtml: item.querySelector('description').textContent,
  };
}

// --- RENDERIZADO EN EL DOM ---------------------------------------------------

/**
 * Rellena de forma segura el texto de un elemento del DOM, si existe.
 */
function establecerTexto(idElemento, texto) {
  const elemento = document.getElementById(idElemento);
  if (elemento) {
    elemento.textContent = texto;
  }
}

/**
 * Muestra un mensaje de error amigable en el contenedor principal, si existe,
 * o en consola en su defecto.
 */
function mostrarError(mensaje) {
  const contenedor = document.getElementById('lectura-error');
  if (contenedor) {
    contenedor.textContent = mensaje;
    contenedor.style.display = 'block';
  } else {
    console.error(mensaje);
  }
}

/**
 * Obtiene la lectura de hoy y la vuelca en los elementos del DOM
 * identificados por los id indicados en la cabecera de este archivo.
 */
async function mostrarLecturaDeHoy() {
  const fechaHoy = obtenerFechaDeHoy();

  let lectura;
  try {
    lectura = await getReadingByDate(fechaHoy);
  } catch (error) {
    mostrarError('No se pudieron cargar las lecturas de hoy. Inténtelo de nuevo más tarde.');
    return;
  }

  if (!lectura) {
    mostrarError(`No se encontraron lecturas para la fecha ${fechaHoy}. Puede que el mes aún no esté publicado.`);
    return;
  }

  establecerTexto('lectura-santo', lectura.santo);
  establecerTexto('lectura-color', `Color litúrgico: ${lectura.color}`);
  establecerTexto('lectura-tiempo', lectura.tiempo_liturgico);

  establecerTexto('lectura-primera', `Primera lectura: ${lectura.lecturas.primera.cita}`);
  establecerTexto('lectura-salmo', `Salmo: ${lectura.lecturas.salmo.cita}`);

  if (lectura.lecturas.segunda) {
    establecerTexto('lectura-segunda', `Segunda lectura: ${lectura.lecturas.segunda.cita}`);
  }

  establecerTexto('lectura-evangelio', `Evangelio: ${lectura.lecturas.evangelio.cita}`);
  establecerTexto('lectura-reflexion', lectura.reflexion);

  const enlaceCompleto = document.getElementById('lectura-enlace-completo');
  if (enlaceCompleto) {
    enlaceCompleto.href = construirEnlaceEvangelioVaticanNews(fechaHoy);
    enlaceCompleto.textContent = 'Leer el texto completo de las lecturas de hoy →';
    enlaceCompleto.target = '_blank';
    enlaceCompleto.rel = 'noopener noreferrer';
  }

  const contenedorTextoCompleto = document.getElementById('lectura-texto-completo');
  if (contenedorTextoCompleto) {
    try {
      const lecturaCompleta = await obtenerLecturaCompletaUSCCB(fechaHoy);
      if (lecturaCompleta) {
        // El HTML viene del feed oficial de la USCCB (Leccionario, "utilizado
        // con permiso"); se muestra tal cual, incluyendo su propio aviso de
        // copyright, sin guardarlo nunca en este repositorio.
        contenedorTextoCompleto.innerHTML = lecturaCompleta.descripcionHtml;
      }
    } catch (errorUSCCB) {
      // Fallo esperable si el proxy CORS no responde: no es un error fatal,
      // el enlace a Vatican News ya montado arriba sigue funcionando.
      console.warn('No se pudo cargar el texto completo en vivo desde USCCB:', errorUSCCB.message);
    }
  }
}

// --- INICIO AUTOMÁTICO --------------------------------------------------------

// Si este script se carga directamente en una página con los id esperados,
// muestra automáticamente la lectura de hoy en cuanto el DOM esté listo.
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', mostrarLecturaDeHoy);
}

// --- EXPORTACIÓN (opcional, para uso con módulos o pruebas) ------------------

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    obtenerFechaDeHoy,
    construirUrlCdn,
    construirUrlLocal,
    obtenerDatosMes,
    getReadingByDate,
    construirEnlaceEvangelioVaticanNews,
    construirSufijoFechaUSCCB,
    obtenerLecturaCompletaUSCCB,
    mostrarLecturaDeHoy,
  };
}
