// Turnos: opciones, horarios según el día y mensaje.
const dias = proximosDias(6, [0]);
const OPC = { pet: ['Perro', 'Gato', 'Otro'], mot: ['Control', 'Vacuna', 'No se siente bien', 'Castración', 'Baño y corte'], dia: dias.map(fechaCorta), hor: [] };
const grupo = (n, l, no = []) => $(`[data-n=${n}]`).innerHTML = l.map((o, i) => `<label><input type="radio" name="${n}" value="${i}" ${no.includes(i) ? 'disabled' : ''}>${o}</label>`).join('');
const eleg = {pet: 0, mot: 0, dia: 0, hor: -1, ...memoria.leer().eleg };
const marca = n => { const i = $(`[name=${n}][value="${eleg[n]}"]:not(:disabled)`); if (i) i.checked = true; return !!i; };
const horas = () => {
  const d = dias[eleg.dia], sab = d.getDay() === 6;
  OPC.hor = sab ? ['9:30', '10:15', '11:00', '11:45', '12:30'] : ['9:30', '10:15', '11:00', '16:00', '16:45', '17:30', '18:15'];
  const ocupadas = OPC.hor.map((_, i) => i).filter(i => (i * 5 + d.getDate()) % 4 === 0);
  grupo('hor', OPC.hor, ocupadas);
  if (!marca('hor')) { eleg.hor = OPC.hor.findIndex((_, i) => !ocupadas.includes(i)); marca('hor'); }
};
const resumen = () => { $('.resumen').textContent = `${OPC.mot[eleg.mot]} para ${$('#nom').value.trim() || 'tu ' + ['perro', 'gato', 'mascota'][eleg.pet]}, ${fechaLarga(dias[eleg.dia])} a las ${OPC.hor[eleg.hor]}.`; };
for (const n of ['pet', 'mot', 'dia']) { grupo(n, OPC[n]); if (!marca(n)) { eleg[n] = 0; marca(n); } }
horas();
$('.turnos form').oninput = e => { if (e.target.type === 'radio') { eleg[e.target.name] = +e.target.value; if (e.target.name === 'dia') horas(); memoria.guardar({ eleg }); } resumen(); };
$('.turnos form').onsubmit = e => { e.preventDefault(); mensaje(`Hola, quiero pedir un turno.\n\nMascota: ${$('#nom').value.trim()} (${OPC.pet[eleg.pet].toLowerCase()})\nMotivo: ${OPC.mot[eleg.mot].toLowerCase()}\nDía: ${fechaLarga(dias[eleg.dia])}\nHora: ${OPC.hor[eleg.hor]}\nMi nombre: ${$('#due').value.trim()}`); };
$('.urgencia .boton').onclick = () => mensaje('URGENCIA. Voy en camino.\n\nQué le pasa:\nEs perro o gato, y cuánto pesa:\nLlego en (minutos):');
recordarCampos(resumen);
resumen();
