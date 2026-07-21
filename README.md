# Lecturas Católicas Diarias - Calendario Litúrgico 2026

## Descripción

Este repositorio ofrece, en formato JSON, las **lecturas del leccionario católico romano** organizadas por día, mes y año, pensadas para que una parroquia, comunidad o sitio web católico pueda mostrar automáticamente en su página principal la liturgia del día: tiempo litúrgico, color, santo o memoria, citas bíblicas de la primera lectura, salmo responsorial, segunda lectura (solo domingos) y evangelio, junto con una breve reflexión pastoral original.

**Importante sobre derechos de autor:** el campo `"texto"` de cada lectura se entrega siempre vacío (`""`). Este repositorio **no reproduce el texto bíblico**, solo las citas (referencias) exactas, ya que los textos de la Sagrada Escritura y el Leccionario están protegidos por derechos de autor de sus respectivas conferencias episcopales y editoriales. Cada parroquia debe usar su propia Biblia o leccionario aprobado para completar el texto si lo desea, o enlazar a fuentes con licencia (por ejemplo, USCCB o la Biblia de su conferencia episcopal).

## Estructura de carpetas

```
lecturas-diarias/
├── data/
│   └── 2026/
│       └── 07.json        # Lecturas de julio de 2026
├── README.md               # Este archivo
└── consumir.js             # Script de ejemplo listo para usar en una parroquia
```

Cada año tendrá su propia carpeta (`data/2026/`, `data/2027/`, ...) y cada mes su propio archivo JSON (`01.json` a `12.json`).

## Estructura del JSON

Cada archivo mensual tiene esta forma:

```json
{
  "mes": "2026-07",
  "dias": [
    {
      "fecha": "2026-07-01",
      "tiempo_liturgico": "Tiempo Ordinario, XIII semana",
      "color": "verde",
      "santo": "Miércoles de la XIII Semana del Tiempo Ordinario",
      "lecturas": {
        "primera":   { "cita": "Amós 5, 14-15. 21-24", "texto": "" },
        "salmo":     { "cita": "Salmo 49, 7. 8-9. 10-11. 12-13. 16bc-17", "texto": "" },
        "evangelio": { "cita": "Mateo 8, 28-34", "texto": "" }
      },
      "reflexion": "Texto pastoral breve, original, centrado en el Evangelio del día."
    }
  ]
}
```

### Significado de cada campo

| Campo | Descripción |
|---|---|
| `fecha` | Fecha en formato `YYYY-MM-DD`. |
| `tiempo_liturgico` | Tiempo litúrgico y semana correspondiente (p. ej. `Tiempo Ordinario, XIV semana` o `Tiempo Ordinario, XIV Domingo (Ciclo C)`). |
| `color` | Color litúrgico del día: `verde` (ferias del Tiempo Ordinario), `blanco` (memorias y fiestas de santos no mártires) o `rojo` (apóstoles y mártires). |
| `santo` | Nombre del santo/memoria/fiesta celebrada, o la descripción del día ferial si no hay memoria. |
| `lecturas.primera` | Primera lectura del día (Antiguo Testamento o, en Pascua, Hechos de los Apóstoles). |
| `lecturas.salmo` | Salmo responsorial. |
| `lecturas.segunda` | **Solo presente los domingos**: segunda lectura (epístolas del Nuevo Testamento). |
| `lecturas.evangelio` | Evangelio del día. |
| `cita` | Referencia bíblica exacta (libro, capítulo y versículos). |
| `texto` | **Siempre vacío (`""`)** por cumplimiento de derechos de autor. Debe completarse por cada parroquia con su propia fuente autorizada, si se desea mostrar el texto completo. |
| `reflexion` | Reflexión pastoral breve (2 a 4 frases), original, con tono accesible, centrada en el Evangelio del día. |

## Cómo consumir el JSON vía CDN (jsDelivr)

Una vez publicado el repositorio en GitHub, cualquier sitio puede consumir el archivo directamente desde jsDelivr, sin necesidad de servidor propio ni de clonar el repositorio:

```
https://cdn.jsdelivr.net/gh/[usuario]/lecturas-diarias@main/data/2026/07.json
```

Sustituye `[usuario]` por tu usuario u organización de GitHub. jsDelivr cachea el contenido de GitHub y lo sirve de forma rápida y gratuita a través de su red CDN.

### Ejemplo de uso con `fetch`

```javascript
async function obtenerLecturasDeHoy() {
  const anio = 2026;
  const mes = String(7).padStart(2, '0'); // "07"
  const url = `https://cdn.jsdelivr.net/gh/[usuario]/lecturas-diarias@main/data/${anio}/${mes}.json`;

  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error(`Error HTTP: ${respuesta.status}`);

    const datos = await respuesta.json();
    const hoy = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

    const lecturaDeHoy = datos.dias.find(dia => dia.fecha === hoy);

    if (lecturaDeHoy) {
      console.log('Santo del día:', lecturaDeHoy.santo);
      console.log('Color litúrgico:', lecturaDeHoy.color);
      console.log('Evangelio:', lecturaDeHoy.lecturas.evangelio.cita);
      console.log('Reflexión:', lecturaDeHoy.reflexion);
    } else {
      console.warn('No se encontraron lecturas para la fecha de hoy.');
    }
  } catch (error) {
    console.error('No se pudieron obtener las lecturas:', error);
  }
}

obtenerLecturasDeHoy();
```

Para una solución completa y lista para copiar (con fallback local, manejo de errores y renderizado en el DOM), consulta [`consumir.js`](./consumir.js).

## Cómo mostrar el texto completo de las lecturas

Como el campo `texto` siempre llega vacío (ver más abajo), `consumir.js` no copia ningún texto bíblico: en su lugar construye un enlace a la página oficial y gratuita de **Vatican News** ("Evangelio del día") para la fecha correspondiente, por ejemplo:

```
https://www.vaticannews.va/es/evangelio-de-hoy/2026/08/01.html
```

Esto es legal porque solo se enlaza a la página, no se redistribuye el texto. Si añades en tu HTML un elemento `<a id="lectura-enlace-completo"></a>`, `consumir.js` lo rellena automáticamente con el enlace del día y el texto "Leer el texto completo de las lecturas de hoy →".

### Texto completo embebido (en vivo, desde el feed oficial de la USCCB)

Si además añades `<div id="lectura-texto-completo"></div>`, `consumir.js` intenta traer el texto completo **en vivo, en cada carga de página** (nunca se guarda en este repositorio) desde el feed RSS oficial en español de la USCCB: `https://bible.usccb.org/es/lecturas.rss`. Ese feed contiene el texto íntegro de cada lectura, tomado del Leccionario oficial ("utilizado con permiso" de la Comisión Episcopal de Pastoral Litúrgica de la Conferencia Episcopal Mexicana), y la propia USCCB autoriza por escrito mostrarlo en sitios de terceros sin pedir permiso, siempre que el sitio no condicione el acceso a un pago (ver [usccb.org/subscribe/rss](https://www.usccb.org/subscribe/rss)).

**Aviso técnico importante:** el feed de USCCB no tiene habilitado CORS, así que el navegador bloquea el `fetch()` directo desde el dominio de la parroquia. `consumir.js` usa por defecto un proxy CORS público y gratuito (`api.allorigins.win`) para esquivar esto — en pruebas reales este proxy respondió con éxito en algunos intentos y con error 500/520 en otros, así que **no es fiable para producción**. Por eso el fetch está envuelto en `try/catch`: si falla, el `div` simplemente queda vacío y el enlace a Vatican News (más arriba) sigue funcionando igual. Si tu parroquia necesita algo más estable, sustituye la constante `PROXY_CORS` en `consumir.js` por un proxy propio (por ejemplo, un archivo PHP de una línea en tu propio hosting que haga `file_get_contents` del feed y lo devuelva) — así evitas depender de un servicio de terceros.

Otras alternativas si necesitas el texto embebido directamente en tu página:

- **Traducción de dominio público**: rellenar `texto` con una traducción sin derechos de autor (p. ej. Torres Amat 1825 o Reina-Valera 1909). Es legal reproducirla íntegra, pero el lenguaje es arcaico y no es la traducción litúrgica oficial.
- **Texto propio de la parroquia**: cada parroquia puede completar el campo `texto` en su propia copia local del JSON (no en este repositorio público) usando su Misal/Leccionario ya autorizado para uso litúrgico. Esto nunca debe hacerse en el repositorio público compartido vía CDN, solo en una copia privada del sitio parroquial.

## Fuentes y licencia de los datos

- Las citas bíblicas y los datos litúrgicos (tiempo litúrgico, color, santoral) han sido verificados contra el **Leccionario Romano** y calendarios litúrgicos oficiales, contrastando con **GCatholic** y **USCCB** (United States Conference of Catholic Bishops).
- Las citas son exactas en su referencia (libro, capítulo, versículos), pero **no se incluye el texto bíblico** en ningún campo `texto`, precisamente para respetar los derechos de autor de las traducciones bíblicas y del Leccionario, que pertenecen a sus editoriales y conferencias episcopales.
- Las reflexiones pastorales son **contenido original** de este repositorio y pueden usarse y adaptarse libremente por las parroquias que consuman estos datos.
- Cada parroquia es responsable de completar el campo `texto` con una fuente bíblica que tenga debidamente licenciada, en caso de querer mostrar el texto completo en su sitio web.
- **Nivel de verificación por mes:** `data/2026/07.json` fue verificado directamente por quien encargó el repositorio contra GCatholic/USCCB. `data/2026/08.json` se generó cruzando el calendario litúrgico universal (GCatholic) con una fuente de citas en español (EWTN); ese archivo incluye un campo `aviso_revision_pastoral` a nivel de mes y, en los días con mayor incertidumbre, un campo `nota_revision` por día. Antes de proclamar o imprimir estas lecturas, la parroquia debe confirmarlas contra su propio Ordo diocesano.
- El ciclo dominical (A/B/C) de cada domingo se indica en `tiempo_liturgico` (por ejemplo, `Ciclo A`). Para el año 2026, el ciclo dominical real (antes de Adviento) es el **Ciclo A**.

## Cómo añadir más meses

1. Crea la carpeta del año si no existe: `data/2026/` (o `data/2027/` para el año siguiente).
2. Añade un archivo `MM.json` (por ejemplo, `data/2026/08.json` para agosto de 2026), siguiendo exactamente la misma estructura descrita arriba.
3. Verifica que el JSON es válido antes de publicarlo, por ejemplo con:
   ```bash
   node -e "JSON.parse(require('fs').readFileSync('data/2026/08.json', 'utf8')); console.log('JSON válido')"
   ```
4. Haz commit y push de los cambios. jsDelivr actualizará automáticamente el contenido servido desde la rama `main` (puede tardar unos minutos en refrescar su caché; para forzar la versión más reciente durante pruebas puede usarse la URL `@main` en lugar de una versión fija, o purgar la caché de jsDelivr).
