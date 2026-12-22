const aviso = (cliente, motivo, dias) => ({ cliente, motivo, fecha: aISO(masDias(dias)), tel: '', avisado: false });
const EJEMPLOS = {
  veterinaria: { rubro: 'Veterinaria: vacunas', negocio: 'Olfato', datos: () => ({ texto: 'Hola {cliente}, te escribimos de Olfato. El {fecha} {vence} {motivo}. ¿Querés que te reservemos un turno?', avisos: [
    aviso('Carolina (Michi)', 'la triple felina de Michi', -6), aviso('Jorge (Toby)', 'la antirrábica de Toby', -2), aviso('Lucía (Nala)', 'la quíntuple de Nala', 0), aviso('Martín (Rocco)', 'la antirrábica de Rocco', 0), aviso('Silvia (Luna)', 'el control anual de Luna', 3), aviso('Diego (Simón)', 'la triple felina de Simón', 5), aviso('Paula (Frida)', 'la quíntuple de Frida', 12)] }) },
  gimnasio: { rubro: 'Gimnasio: cuotas', negocio: 'Contrapeso', datos: () => ({ texto: 'Hola {cliente}, te escribimos de Contrapeso. {motivo} {vence} el {fecha}. Podés pagar por transferencia o en recepción. ¡Gracias!', avisos: [
    aviso('Nicolás', 'Tu plan de 3 días', -4), aviso('Florencia', 'Tu pase libre', -1), aviso('Gastón', 'Tu plan de 2 días', 0), aviso('Camila', 'Tu plan de 5 días', 1), aviso('Ezequiel', 'Tu apto médico', 4), aviso('Romina', 'Tu plan de 3 días', 6), aviso('Julián', 'Tu pase libre', 15)] }) },
  eventos: { rubro: 'Salón: señas y visitas', negocio: 'Quinta Los Talas', datos: () => ({ texto: 'Hola {cliente}, te escribimos de Quinta Los Talas. Te recordamos {motivo}: {fecha}. Cualquier duda, contestá por acá.', avisos: [
    aviso('Marta y Luis', 'la fecha para la seña del casamiento', -3), aviso('Familia Ojeda', 'la visita al salón', 0), aviso('Brenda', 'la segunda cuota de tu quince', 2), aviso('Andrea', 'la prueba de menú', 6), aviso('Textil Norte', 'el saldo de la fiesta de la empresa', 9)] }) }
};
const FILTROS = { 'Para avisar': a => !a.avisado && dias(a) <= 7, 'Más adelante': a => !a.avisado && dias(a) > 7, 'Avisados': a => a.avisado };
const dias = a => Math.round((deISO(a.fecha) - HOY) / 864e5);
const cuando = a => { const d = dias(a); return a.avisado ? ['bien', 'Avisado'] : d < 0 ? ['mal', d === -1 ? 'Venció ayer' : `Venció hace ${-d} días`] : d === 0 ? ['aviso', 'Vence hoy'] : ['bien', d === 1 ? 'Vence mañana' : `En ${d} días`]; };
let ver = 'Para avisar';

const panel = iniciarPanel('recordatorios', EJEMPLOS, nuevo => {
  const { avisos, texto } = panel.d;
  if (nuevo) { ver = 'Para avisar'; $('#fecha').value = aISO(masDias(7)); }
  if ($('#plantilla') !== document.activeElement) $('#plantilla').value = texto;
  const pend = avisos.filter(a => !a.avisado);
  $('.resumen').innerHTML = `<div><dt>Vencidos</dt><dd>${pend.filter(a => dias(a) < 0).length}</dd></div><div><dt>Vencen hoy</dt><dd>${pend.filter(a => dias(a) === 0).length}</dd></div><div><dt>Próximos 7 días</dt><dd>${pend.filter(a => dias(a) > 0 && dias(a) <= 7).length}</dd></div>`;
  $('.pestanas').innerHTML = Object.entries(FILTROS).map(([t, f]) => `<button type="button" data-v="${t}" aria-pressed="${t === ver}">${t} (${avisos.filter(f).length})</button>`).join('');
  $('.avisos tbody').innerHTML = avisos.filter(FILTROS[ver]).sort((a, b) => a.fecha.localeCompare(b.fecha)).map(a => {
    const [c, t] = cuando(a), i = avisos.indexOf(a), m = a.motivo[0].toUpperCase() + a.motivo.slice(1);
    return `<tr><td><b>${esc(a.cliente)}</b></td><td>${esc(m)}</td><td>${diaMes(deISO(a.fecha))}</td><td><span class="est ${c}">${t}</span></td><td>${a.avisado ? `<button type="button" class="liso" data-volver="${i}">Deshacer</button>` : `<button type="button" class="boton chico" data-avisar="${i}" aria-label="Avisar a ${esc(a.cliente)}">Avisar</button>`}</td></tr>`;
  }).join('') || '<tr><td colspan="5" class="vacia">No hay nadie en esta lista.</td></tr>';
});

const armar = a => panel.d.texto.replaceAll('{cliente}', a.cliente.replace(/ \(.*\)/, '')).replaceAll('{motivo}', a.motivo).replaceAll('{vence}', dias(a) < 0 ? 'venció' : 'vence').replaceAll('{fecha}', deISO(a.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' }));
// 11 2345-6789 pasa a 5491123456789, que es lo que pide WhatsApp.
const telefono = t => { const n = t.replace(/\D/g, '').replace(/^(549|54|0)/, ''); return n.length === 10 ? '549' + n : ''; };

$('.pestanas').onclick = e => { const b = e.target.closest('button'); if (b) { ver = b.dataset.v; panel.guardar(); $('.pestanas [aria-pressed=true]').focus(); } };
$('.avisos tbody').onclick = e => {
  const { avisar, volver } = e.target.dataset, a = panel.d.avisos[avisar ?? volver];
  if (!a) return;
  if (volver) { a.avisado = false; return panel.guardar(); }
  mensaje(armar(a), { titulo: `Mensaje para ${a.cliente}`, tel: telefono(a.tel), nota: 'Al abrir WhatsApp queda marcado como avisado. El mensaje lo mandás vos.' });
  $('.wa footer a').onclick = () => { a.avisado = true; panel.guardar(); $('.wa').close(); };
};
$('#plantilla').oninput = e => { panel.d.texto = e.target.value; panel.guardar(); };
$('#texto').onsubmit = e => e.preventDefault();
$('#nuevo').onsubmit = e => {
  e.preventDefault();
  const a = { cliente: $('#cliente').value.trim(), motivo: $('#motivo').value.trim(), fecha: $('#fecha').value, tel: $('#tel').value, avisado: false };
  if (!a.cliente || !a.motivo) return;
  panel.d.avisos.push(a);
  ver = dias(a) > 7 ? 'Más adelante' : 'Para avisar';
  e.target.reset(); $('#fecha').value = aISO(masDias(7));
  panel.guardar();
};
