// Lo que comparten las herramientas: elegir el ejemplo del rubro y guardar los cambios en este navegador.
const HOY = (() => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; })();
const masDias = (n, d = HOY) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
const aISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deISO = t => { const [a, m, d] = t.split('-'); return new Date(+a, m - 1, +d, 12); };
const diaMes = d => d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }).replace('.', '');

// ejemplos: { id: { negocio, rubro, datos() } }. Se puede abrir directo con ?rubro=id.
function iniciarPanel(herramienta, ejemplos, alCambiar) {
  const pedido = new URLSearchParams(location.search).get('rubro');
  const panel = { id: ejemplos[pedido] ? pedido : Object.keys(ejemplos)[0], d: null };
  const clave = () => `herramienta:${herramienta}:${panel.id}`;
  panel.guardar = () => { try { localStorage.setItem(clave(), JSON.stringify(panel.d)); } catch { /* sin almacenamiento */ } alCambiar(); };
  panel.reiniciar = () => { panel.d = ejemplos[panel.id].datos(); panel.guardar(); };
  const abrir = () => {
    let g; try { g = JSON.parse(localStorage.getItem(clave())); } catch { /* sin almacenamiento */ }
    panel.d = g || ejemplos[panel.id].datos();
    $('h1 small').textContent = ejemplos[panel.id].negocio;
    alCambiar(true);
  };
  const s = $('.ejemplo select');
  s.innerHTML = Object.entries(ejemplos).map(([k, e]) => `<option value="${k}">${e.rubro}</option>`).join('');
  s.value = panel.id;
  s.onchange = () => { panel.id = s.value; history.replaceState(null, '', '?rubro=' + panel.id); abrir(); };
  const r = $('[data-reiniciar]'); if (r) r.onclick = panel.reiniciar;
  setTimeout(abrir);
  return panel;
}
