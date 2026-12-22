// Lectura de planillas: archivos CSV, hojas de Google compartidas con link y la planilla de prueba de herramientas/precios.
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const llano = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const aId = t => llano(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esSi = t => !['no', 'n', '0', 'false', 'sin stock'].includes(llano(t));

// Entiende 9500, 9.500, 9.500,50, $ 9.500 y 9500.50.
function aNumero(t) {
  let s = String(t ?? '').replace(/[^\d.,-]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s) || 0;
}

// Convierte el texto en filas { columna: valor }. Acepta coma o punto y coma, y comillas.
function leerCSV(texto) {
  const t = texto.replace(/^\uFEFF/, ''), primera = t.split('\n')[0], sep = primera.split(';').length > primera.split(',').length ? ';' : ',';
  const filas = []; let fila = [], celda = '', dentro = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (dentro) { if (c === '"') { if (t[i + 1] === '"') { celda += '"'; i++; } else dentro = false; } else celda += c; }
    else if (c === '"') dentro = true;
    else if (c === sep) { fila.push(celda); celda = ''; }
    else if (c === '\n') { fila.push(celda); filas.push(fila); fila = []; celda = ''; }
    else if (c !== '\r') celda += c;
  }
  if (celda || fila.length) { fila.push(celda); filas.push(fila); }
  const columnas = (filas.shift() || []).map(c => aId(c).replace(/-/g, '_'));
  return filas.filter(f => f.some(c => c.trim())).map(f => Object.fromEntries(columnas.map((c, i) => [c, (f[i] ?? '').trim()])));
}

// Dirección para leer una hoja de Google compartida como "cualquiera con el link puede ver".
const hojaDeGoogle = (id, hoja) => `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(hoja)}`;

// Espera hasta 5 segundos, para no dejar la página vacía si la hoja no responde.
async function traerCSV(url) {
  const r = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error(`La planilla respondió ${r.status}`);
  const filas = leerCSV(await r.text());
  if (!filas.length) throw new Error('La planilla está vacía');
  return filas;
}

// Usa la planilla del cliente y, si falla, la copia del sitio. Con ?planilla=prueba usa la que se edita en herramientas/precios.
async function usarPlanilla(url, copia, nombre, alLeer) {
  const clave = 'planilla:' + nombre;
  if (new URLSearchParams(location.search).get('planilla') === 'prueba') {
    const leer = () => { try { return JSON.parse(localStorage.getItem(clave)); } catch { return null; } };
    addEventListener('storage', e => { if (e.key === clave) alLeer(leer() || []); });
    const filas = leer();
    if (filas) return alLeer(filas);
  }
  try { alLeer(await traerCSV(url)); }
  catch (e) { console.warn(e); alLeer(await traerCSV(copia)); }
}

function bajarCSV(nombre, columnas, filas) {
  const celda = v => /[",\n;]/.test(v = String(v ?? '')) ? `"${v.replace(/"/g, '""')}"` : v;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + [columnas, ...filas].map(f => f.map(celda).join(',')).join('\n')], { type: 'text/csv' }));
  a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
