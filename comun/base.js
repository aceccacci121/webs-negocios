// Funciones compartidas por las demos.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pesos = n => '$ ' + Math.round(n).toLocaleString('es-AR');
const num = (n, d = 0) => n.toLocaleString('es-AR', { maximumFractionDigits: d });

// Recuerda lo elegido si se recarga la página (solo en esta pestaña).
const memoria = {
  clave: 'demo:' + location.pathname,
  leer() { try { return JSON.parse(sessionStorage.getItem(this.clave)) || {}; } catch { return {}; } },
  guardar(o) { try { sessionStorage.setItem(this.clave, JSON.stringify({ ...this.leer(), ...o })); } catch { /* sin almacenamiento */ } }
};

// Guarda y repone todos los campos que tengan id.
function recordarCampos(alReponer) {
  const campos = $$('input[id],select[id],textarea[id]');
  const guardados = memoria.leer().campos || {};
  const marcable = e => e.type === 'checkbox' || e.type === 'radio';
  for (const e of campos) if (e.id in guardados) marcable(e) ? e.checked = guardados[e.id] : e.value = guardados[e.id];
  addEventListener('input', () => memoria.guardar({ campos: Object.fromEntries(campos.map(e => [e.id, marcable(e) ? e.checked : e.value])) }));
  alReponer?.();
}

// Carrito mínimo: cantidades por id, con aviso en cada cambio.
function crearCarrito(alCambiar) {
  const cant = memoria.leer().carrito || {};
  const c = {
    de: id => cant[id] || 0,
    poner(id, n) { n > 0 ? cant[id] = n : delete cant[id]; memoria.guardar({ carrito: cant }); alCambiar(c); },
    ids: () => Object.keys(cant),
    vaciar() { for (const k in cant) delete cant[k]; memoria.guardar({ carrito: cant }); alCambiar(c); }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mas],[data-menos]');
    if (!b) return;
    const id = b.dataset.mas ?? b.dataset.menos, paso = +(b.dataset.paso || 1);
    c.poner(id, c.de(id) + ('mas' in b.dataset ? paso : -paso));
  });
  return c;
}

const FERIADOS = ['25/12', '1/1', '1/5'];
// Próximos n días hábiles para el negocio. cerrados: 0 = domingo ... 6 = sábado.
function proximosDias(n, cerrados = []) {
  const dias = [], d = new Date(); d.setHours(12, 0, 0, 0);
  while (dias.length < n) { d.setDate(d.getDate() + 1); if (!cerrados.includes(d.getDay()) && !FERIADOS.includes(`${d.getDate()}/${d.getMonth() + 1}`)) dias.push(new Date(d)); }
  return dias;
}
const fechaCorta = d => d.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
const fechaLarga = d => d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });

// Muestra el mensaje antes de abrir WhatsApp. opc: titulo, nota y tel (con código de país).
function mensaje(texto, opc = {}) {
  let d = $('.wa');
  if (!d) {
    d = document.createElement('dialog');
    d.className = 'wa';
    d.innerHTML = `<header><b></b><button type="button" aria-label="Cerrar">&times;</button></header>
      <div class="chat"><div class="globo"></div></div>
      <footer><a target="_blank" rel="noopener">Probar en WhatsApp</a><button type="button">Copiar mensaje</button>
      <p></p></footer>`;
    document.body.append(d);
    $('header button', d).onclick = () => d.close();
    d.onclick = e => { if (e.target === d) d.close(); };
    $('footer button', d).onclick = async e => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText($('.globo', d).textContent); b.textContent = 'Mensaje copiado'; }
      catch { b.textContent = 'No se pudo copiar: seleccioná el texto'; }
      setTimeout(() => b.textContent = 'Copiar mensaje', 2200);
    };
  }
  $('header b', d).textContent = opc.titulo || 'Así le llega el mensaje al negocio';
  $('footer p', d).textContent = opc.nota || 'En el sitio final se abre directo el chat del negocio. En esta muestra elegís vos a quién mandárselo.';
  $('.globo', d).textContent = texto;
  $('footer a', d).href = `https://wa.me/${opc.tel || ''}?text=${encodeURIComponent(texto)}`;
  d.showModal();
}
