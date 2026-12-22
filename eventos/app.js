// Presupuesto: opciones, precio por invitado y adicionales de ejemplo.
const G = { tipo: ['radio', ['Casamiento', 'Quince', 'Cumpleaños', 'Empresa']], mom: ['radio', ['Sábado a la noche', 'Viernes a la noche', 'Domingo al mediodía']], ext: ['checkbox', ['DJ y luces', 'Barra de tragos', 'Fotos']] };
const est = { tipo: 0, mom: 0, ext: [0], ...memoria.leer().est };
for (const [g, [t, l]] of Object.entries(G)) $(`[data-g=${g}]`).innerHTML = l.map((o, i) => `<label><input type="${t}" name="${g}" value="${i}" ${(t === 'radio' ? est[g] === i : est[g].includes(i)) ? 'checked' : ''}>${o}</label>`).join('');
const CUB = [46000, 43000, 38000, 40000], MOM = [1, .88, .8], EXT = [650000, i => i * 6500, 720000];
let total = 0;
const plano = () => {
  const n = +$('#inv').value, m = Math.ceil(n / 10);
  $('#cu').textContent = n;
  const zona = (x, w, h, t) => `<rect x="${x}" y="18" width="${w}" height="${h}" fill="#f3f4ef" stroke="#8b9180"/><text x="${x + w / 2}" y="${18 + h / 2 + 5}" text-anchor="middle" font-family="Mulish Variable,sans-serif" font-size="15" fill="#2a2d28">${t}</text>`;
  let s = '<path d="M250 354H8V6h584v348H350" fill="none" stroke="#2a2d28" stroke-width="3"/><path d="M250 354v-32M350 354v-32M250 322a32 32 0 0 1 32 32M350 322a32 32 0 0 0-32 32" fill="none" stroke="#8b9180"/>' + zona(232, 136, 74, 'Pista');
  if (est.ext.includes(1)) s += zona(22, 110, 32, 'Barra');
  if (est.ext.includes(0)) s += zona(468, 110, 32, 'DJ');
  const porFila = Math.min(8, Math.max(3, Math.ceil(m / 3))), filas = Math.ceil(m / porFila);
  for (let i = 0; i < m; i++) {
    const f = Math.floor(i / porFila), enF = Math.min(porFila, m - f * porFila);
    const x = 300 + (i % porFila - (enF - 1) / 2) * 70, y = 212 + (f - (filas - 1) / 2) * 72;
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; s += `<circle cx="${(x + Math.cos(a) * 25).toFixed(1)}" cy="${(y + Math.sin(a) * 25).toFixed(1)}" r="3.6" fill="#fff" stroke="#8b9180"/>`; }
    s += `<circle cx="${x}" cy="${y}" r="17" fill="#dfe3d6" stroke="#4d5a3f"/>`;
  }
  $('#pl').innerHTML = s;
  total = n * CUB[est.tipo] * MOM[est.mom] + est.ext.reduce((a, i) => a + (typeof EXT[i] === 'function' ? EXT[i](n) : EXT[i]), 0);
  $('#mesas').textContent = `${m} mesas de diez invitados.`;
  $('.tot b').textContent = pesos(total); $('.tot span').textContent = `${pesos(total / n)} por invitado, estimado`;
};
$('.presu form').oninput = () => { est.tipo = +$('[name=tipo]:checked').value; est.mom = +$('[name=mom]:checked').value; est.ext = $$('[name=ext]:checked').map(e => +e.value); memoria.guardar({ est }); plano(); };

const sab = proximosDias(110, [0, 1, 2, 3, 4, 5]).slice(5, 17), libre = sab.map((d, i) => (i * 7 + 3) % 5 > 1);
let fe = libre.indexOf(true);
const fechas = () => { $('.fechas ul').innerHTML = sab.map((d, i) => `<li><button class="f" type="button" data-i="${i}" ${libre[i] ? '' : 'disabled'} aria-pressed="${i === fe}"><b>${d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })}</b>${!libre[i] ? 'Reservado' : i === fe ? 'Elegido' : 'Libre'}</button></li>`).join(''); };
$('.fechas ul').onclick = e => { const b = e.target.closest('.f'); if (b) { fe = +b.dataset.i; fechas(); $(`[data-i="${fe}"]`).focus(); } };
$('.fechas .boton').onclick = () => mensaje(`Hola, quiero consultar por una fecha.\n\nEvento: ${G.tipo[1][est.tipo].toLowerCase()}\nFecha: ${fechaLarga(sab[fe])}\nInvitados: ${$('#inv').value}${est.ext.length ? '\nSumamos: ' + est.ext.map(i => G.ext[1][i].replace(/^[BF]/, l => l.toLowerCase())).join(', ') : ''}\nEstimado de la web: ${pesos(total)}\n\n¿Podemos coordinar una visita?`);
recordarCampos();
plano();
fechas();
