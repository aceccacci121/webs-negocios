const EJEMPLOS = {
  parrilla: { rubro: 'Parrilla', negocio: 'Cuatro Leños', web: '../../parrilla/', csv: 'carta.csv', ancla: '#carta', cols: [['seccion', 'Sección'], ['plato', 'Plato'], ['descripcion', 'Descripción'], ['precio', 'Precio'], ['disponible', 'Disponible']], muestra: ['plato', 'precio', 'disponible'] },
  corralon: { rubro: 'Corralón', negocio: 'Tres Hornos', web: '../../corralon/', csv: 'catalogo.csv', ancla: '#catalogo', cols: [['codigo', 'Código'], ['rubro', 'Rubro'], ['producto', 'Producto'], ['presentacion', 'Presentación'], ['precio', 'Precio'], ['se_vende_de_a', 'Se vende de a'], ['disponible', 'Disponible']], muestra: ['codigo', 'producto', 'precio', 'disponible'] }
};
let id = new URLSearchParams(location.search).get('rubro'); if (!EJEMPLOS[id]) id = 'parrilla';
let filas = [], original = [], atras = [];
const copia = f => f.map(x => ({ ...x }));

function publicar(texto) {
  try { localStorage.setItem('planilla:' + id, JSON.stringify(filas)); } catch { /* sin almacenamiento */ }
  $('#deshacer').disabled = !atras.length;
  $('.hecho').textContent = texto || '';
  $$('.hojita tbody tr').forEach((tr, i) => tr.classList.toggle('cambio', JSON.stringify(filas[i]) !== JSON.stringify(original[i])));
}
function dibujar() {
  const e = EJEMPLOS[id];
  $('.hojita thead').innerHTML = `<tr>${e.muestra.map(c => `<th>${e.cols.find(x => x[0] === c)[1]}</th>`).join('')}</tr>`;
  $('.hojita tbody').innerHTML = filas.map((f, i) => `<tr>${e.muestra.map(c => {
    const n = `aria-label="${e.cols.find(x => x[0] === c)[1]} de ${esc(f.plato || f.producto)}" data-i="${i}" data-c="${c}"`;
    return c === 'codigo' ? `<td class="fijo">${esc(f[c])}</td>` : c === 'disponible' ? `<td><select ${n}><option ${esSi(f[c]) ? 'selected' : ''}>Sí</option><option ${esSi(f[c]) ? '' : 'selected'}>No</option></select></td>` : `<td class="${c}"><input ${n} value="${esc(c === 'precio' ? num(aNumero(f[c])) : f[c])}" ${c === 'precio' ? 'inputmode="numeric"' : ''}></td>`;
  }).join('')}</tr>`).join('');
}
async function abrir(limpio) {
  const e = EJEMPLOS[id];
  $('h1 small').textContent = e.negocio;
  original = await traerCSV(e.web + e.csv);
  let g; try { g = JSON.parse(localStorage.getItem('planilla:' + id)); } catch { /* sin almacenamiento */ }
  filas = !limpio && Array.isArray(g) && g.length === original.length ? g : copia(original);
  atras = [];
  dibujar(); publicar();
  // Baja hasta los precios dentro de la vista previa, sin mover la página de afuera.
  const marco = $('.tel iframe');
  marco.onload = () => setTimeout(() => { const w = marco.contentWindow, x = w.document.querySelector(e.ancla); if (x) w.scrollTo({ top: x.getBoundingClientRect().top + w.scrollY - 70, behavior: 'instant' }); }, 300);
  marco.src = `${e.web}?planilla=prueba`;
}
const recordar = () => { atras.push(copia(filas)); if (atras.length > 30) atras.shift(); };

$('.ejemplo select').innerHTML = Object.entries(EJEMPLOS).map(([k, e]) => `<option value="${k}">${e.rubro}</option>`).join('');
$('.ejemplo select').value = id;
$('.ejemplo select').onchange = e => { id = e.target.value; history.replaceState(null, '', '?rubro=' + id); abrir(); };
$('[data-reiniciar]').onclick = () => abrir(true);
$('.hojita tbody').onchange = e => {
  const { i, c } = e.target.dataset, v = c === 'precio' ? String(aNumero(e.target.value)) : e.target.value.trim();
  if (c === 'precio') { if (!+v) { e.target.value = num(aNumero(filas[i][c])); $('.hecho').textContent = ''; return; } e.target.value = num(+v); }
  if (filas[i][c] === v) return;
  recordar(); filas[i][c] = v; publicar('Web actualizada');
};
$('.hojita tbody').onkeydown = e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); e.target.blur(); $(`[data-c="${e.target.dataset.c}"][data-i="${+e.target.dataset.i + 1}"]`)?.focus(); } };
$('#suba').onsubmit = e => {
  e.preventDefault();
  const p = +$('#pct').value; if (!p) return;
  recordar();
  // Redondea a 100 los precios altos y a 10 los bajos.
  for (const f of filas) { const n = aNumero(f.precio) * (1 + p / 100), r = n >= 2000 ? 100 : 10; f.precio = String(Math.max(r, Math.round(n / r) * r)); }
  dibujar(); publicar('Web actualizada');
};
$('#deshacer').onclick = () => { filas = atras.pop(); dibujar(); publicar('Web actualizada'); };
$('#bajar').onclick = () => { const e = EJEMPLOS[id]; bajarCSV(e.csv, e.cols.map(c => c[1]), filas.map(f => e.cols.map(c => f[c[0]]))); };
abrir();
