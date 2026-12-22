const fila = (n, u, stock, min, prov) => ({ n, u, stock, min, prov });
const EJEMPLOS = {
  corralon: { rubro: 'Corralón', negocio: 'Tres Hornos', datos: () => ({ movs: [], prods: [
    fila('Cemento Portland', 'bolsa de 25 kg', 38, 60, 'Cementos del Norte'), fila('Cemento de albañilería', 'bolsa de 25 kg', 92, 40, 'Cementos del Norte'), fila('Cal hidratada', 'bolsa de 20 kg', 0, 30, 'Cementos del Norte'),
    fila('Ladrillo hueco de 12', 'unidad', 4300, 2000, 'Ladrillera San José'), fila('Ladrillo hueco de 18', 'unidad', 1250, 1500, 'Ladrillera San José'),
    fila('Hierro del 8', 'barra de 12 m', 140, 80, 'Aceros Pilar'), fila('Malla sima 15×15', 'panel', 9, 15, 'Aceros Pilar'), fila('Chapa sinusoidal', 'metro', 210, 100, 'Aceros Pilar'), fila('Carretilla', 'unidad', 6, 3, 'Ferretera Oeste')] }) },
  veterinaria: { rubro: 'Veterinaria', negocio: 'Olfato', datos: () => ({ movs: [], prods: [
    fila('Vacuna antirrábica', 'dosis', 11, 15, 'Droguería Animal'), fila('Vacuna quíntuple', 'dosis', 22, 12, 'Droguería Animal'), fila('Vacuna triple felina', 'dosis', 0, 8, 'Droguería Animal'),
    fila('Pipeta perro 10 a 20 kg', 'unidad', 34, 20, 'Droguería Animal'), fila('Antiparasitario en comprimidos', 'caja', 7, 10, 'Droguería Animal'),
    fila('Alimento perro adulto', 'bolsa de 15 kg', 13, 8, 'Distribuidora Norte'), fila('Alimento gato adulto', 'bolsa de 7,5 kg', 4, 6, 'Distribuidora Norte'), fila('Piedras sanitarias', 'bolsa de 4 kg', 25, 12, 'Distribuidora Norte')] }) },
  parrilla: { rubro: 'Parrilla', negocio: 'Cuatro Leños', datos: () => ({ movs: [], prods: [
    fila('Vacío', 'kg', 18, 25, 'Frigorífico Del Viso'), fila('Asado de tira', 'kg', 42, 30, 'Frigorífico Del Viso'), fila('Entraña', 'kg', 0, 8, 'Frigorífico Del Viso'), fila('Chorizo', 'unidad', 130, 80, 'Frigorífico Del Viso'), fila('Pollo', 'unidad', 16, 12, 'Frigorífico Del Viso'),
    fila('Papas', 'kg', 35, 50, 'Verdulería mayorista'), fila('Leña de quebracho', 'bolsa', 14, 10, 'Leñera Ruta 8'), fila('Gaseosa', 'botella de 500 cc', 96, 48, 'Distribuidora de bebidas'), fila('Vino de la casa', 'botella', 11, 18, 'Distribuidora de bebidas')] }) }
};
const estado = p => p.stock <= 0 ? ['mal', 'Sin stock'] : p.stock <= p.min ? ['aviso', 'Reponer'] : ['bien', 'Bien'];
let ver = 'Todos';

const panel = iniciarPanel('inventario', EJEMPLOS, nuevo => {
  if (nuevo) { ver = 'Todos'; $('#busca').value = ''; $('.dicho').textContent = ''; }
  const { prods, movs } = panel.d, faltan = prods.filter(p => p.stock <= p.min), sin = prods.filter(p => p.stock <= 0).length;
  $('.resumen').innerHTML = `<div><dt>Productos</dt><dd>${prods.length}</dd></div><div><dt>Para reponer</dt><dd>${faltan.length}</dd></div><div><dt>Sin stock</dt><dd>${sin}</dd></div>`;
  $('.pestanas').innerHTML = [['Todos', prods.length], ['Para reponer', faltan.length]].map(([t, n]) => `<button type="button" data-v="${t}" aria-pressed="${t === ver}">${t} (${n})</button>`).join('');

  const q = llano($('#busca').value), lista = (ver === 'Todos' ? prods : faltan).filter(p => llano(p.n).includes(q));
  $('.stock tbody').innerHTML = lista.map(p => { const [c, t] = estado(p); return `<tr><td><b>${esc(p.n)}</b><small>${esc(p.u)}</small></td><td class="n"><b>${num(p.stock)}</b></td><td class="n">${num(p.min)}</td><td><span class="est ${c}">${t}</span></td><td class="n"><button type="button" class="liso" data-p="${prods.indexOf(p)}" aria-label="Anotar movimiento de ${esc(p.n)}">Anotar</button></td></tr>`; }).join('') || '<tr><td colspan="5" class="vacia">No hay productos con ese filtro.</td></tr>';

  const elegido = $('#prod').value;
  $('#prod').innerHTML = prods.map((p, i) => `<option value="${i}">${esc(p.n)}</option>`).join('');
  if (!nuevo && elegido) $('#prod').value = elegido;

  const porProv = faltan.reduce((o, p) => ((o[p.prov] ??= []).push(p), o), {});
  $('.reponer').innerHTML = faltan.length ? `<ul>${Object.entries(porProv).map(([v, ps]) => `<li><b>${esc(v)}</b><p>${ps.map(p => `${num(p.min * 2 - p.stock)} de ${esc(p.n.toLowerCase())}`).join(', ')}</p><button type="button" class="boton borde chico" data-prov="${esc(v)}">Pedir por WhatsApp</button></li>`).join('')}</ul>` : '<p class="vacia">Todo por encima del mínimo.</p>';
  $('.movs').innerHTML = movs.slice(0, 6).map(m => `<li><span>${esc(m.n)}</span><b>${m.c > 0 ? '+' : '−'}${num(Math.abs(m.c))}</b></li>`).join('') || '<li>Todavía no anotaste movimientos.</li>';
});

$('#busca').oninput = () => panel.guardar();
$('.pestanas').onclick = e => { const b = e.target.closest('button'); if (b) { ver = b.dataset.v; panel.guardar(); $('.pestanas [aria-pressed=true]').focus(); } };
$('.stock tbody').onclick = e => { const i = e.target.dataset.p; if (i) { $('#prod').value = i; $('#cuanto').focus(); $('#cuanto').select(); } };
$('#mov').onsubmit = e => {
  e.preventDefault();
  const p = panel.d.prods[$('#prod').value], c = +$('#cuanto').value, dicho = $('.dicho');
  if ($('#tipo').value === '-1' && c > p.stock) { dicho.textContent = `No alcanza: hay ${num(p.stock)} de ${p.n.toLowerCase()}.`; return; }
  p.stock += c * +$('#tipo').value;
  panel.d.movs.unshift({ n: p.n, c: c * +$('#tipo').value });
  dicho.textContent = `Listo. Quedan ${num(p.stock)} de ${p.n.toLowerCase()}.`;
  $('#cuanto').value = 1;
  panel.guardar();
};
$('.reponer').onclick = e => {
  const v = e.target.dataset.prov; if (!v) return;
  mensaje(`Hola, les paso el pedido de ${EJEMPLOS[panel.id].negocio}:\n\n${panel.d.prods.filter(p => p.prov === v && p.stock <= p.min).map(p => `${num(p.min * 2 - p.stock)} x ${p.n} (${p.u})`).join('\n')}\n\n¿Me confirman precio y día de entrega?`, { titulo: `Pedido para ${v}`, nota: 'Pide lo necesario para llegar al doble del mínimo. En el uso real se abre directo el chat del proveedor.' });
};
$('#bajar').onclick = () => bajarCSV('inventario.csv', ['Producto', 'Unidad', 'Stock', 'Mínimo', 'Proveedor'], panel.d.prods.map(p => [p.n, p.u, p.stock, p.min, p.prov]));
