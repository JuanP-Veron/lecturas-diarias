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
 *   <script src="consumir.js"></script>
 */

// --- CONFIGURACIÓN ---------------------------------------------------------

// Sustituye [usuario] por el usuario u organización real de GitHub.
const USUARIO_GITHUB = '[usuario]';
const REPO_GITHUB = 'lecturas-diarias';
const RAMA = 'main';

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
    mostrarLecturaDeHoy,
  };
}
