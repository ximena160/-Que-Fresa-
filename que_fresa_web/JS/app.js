const CLAVE_CARRITO = "carritoQueFresa";

function obtenerCarrito(){
  try { return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || []; }
  catch(e){ return []; }
}
function guardarCarrito(carrito){
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  actualizarContadorCarrito();
}
function dinero(n){ return Number(n).toLocaleString("es-MX",{style:"currency",currency:"MXN",maximumFractionDigits:0}); }
function actualizarContadorCarrito(){
  const el=document.getElementById("contador-carrito");
  if(el) el.textContent=obtenerCarrito().reduce((s,p)=>s+Number(p.cantidad||1),0);
}
function textoSeleccionado(form,nombre){
  return [...form.querySelectorAll(`[name="${nombre}"]:checked`)].map(x=>x.dataset.label||x.value);
}
function agregarProducto(producto){
  const carrito=obtenerCarrito();
  carrito.push({...producto,id:Date.now()+Math.random(),cantidad:1});
  guardarCarrito(carrito);
  alert("¡Tu producto se agregó al carrito!");
}
function renderizarCarrito(){
  const lista=document.getElementById("lista-carrito");
  if(!lista) return;
  const carrito=obtenerCarrito();
  const totalEl=document.getElementById("total-carrito");
  if(!carrito.length){
    lista.innerHTML='<div class="vacio"><h3>Tu carrito está vacío 🍓</h3><p>Elige tus fresas favoritas y personalízalas.</p><a class="btn-fresa" href="menu.html">Ver menú</a></div>';
    if(totalEl) totalEl.textContent=dinero(0);
    return;
  }
  lista.innerHTML=carrito.map((p,i)=>`
    <article class="carrito-item">
      <div>
        <h3>${escapar(p.nombre)}</h3>
        <p>${escapar(p.detalle||"")}</p>
        <p><strong>Cantidad:</strong> ${p.cantidad} · <strong>Precio:</strong> ${dinero(p.precio)} c/u</p>
        <p><strong>Subtotal:</strong> ${dinero(p.precio*p.cantidad)}</p>
      </div>
      <div class="acciones">
        <button class="btn-fresa btn-secundario" type="button" onclick="cambiarCantidad(${i},-1)" aria-label="Disminuir cantidad">−</button>
        <button class="btn-fresa btn-secundario" type="button" onclick="cambiarCantidad(${i},1)" aria-label="Aumentar cantidad">+</button>
        <button class="btn-fresa" type="button" onclick="eliminarProducto(${i})">Eliminar</button>
      </div>
    </article>`).join("");
  totalEl.textContent=dinero(carrito.reduce((s,p)=>s+p.precio*p.cantidad,0));
}
function escapar(valor){
  return String(valor??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function cambiarCantidad(i,cambio){
  const c=obtenerCarrito(); if(!c[i])return;
  c[i].cantidad+=cambio;
  if(c[i].cantidad<=0)c.splice(i,1);
  guardarCarrito(c);renderizarCarrito();
}
function eliminarProducto(i){const c=obtenerCarrito();c.splice(i,1);guardarCarrito(c);renderizarCarrito();}
function vaciarCarrito(){if(confirm("¿Quieres eliminar todos los productos del carrito?")){guardarCarrito([]);renderizarCarrito();}}
function renderizarResumenCompra(){
  const cont=document.getElementById("productos-resumen");
  if(!cont)return;
  const carrito=obtenerCarrito();
  const total=carrito.reduce((s,p)=>s+p.precio*p.cantidad,0);
  if(!carrito.length){cont.innerHTML='<p class="alerta">No hay productos en tu carrito. <a href="menu.html">Regresar al menú</a>.</p>';}
  else{
    cont.innerHTML=carrito.map(p=>`<div class="carrito-item"><div><strong>${escapar(p.nombre)}</strong><p>${escapar(p.detalle||"")}</p><small class="muted">Cantidad: ${p.cantidad}</small></div><strong>${dinero(p.precio*p.cantidad)}</strong></div>`).join("");
  }
  const t=document.getElementById("total-resumen"); if(t)t.textContent=dinero(total);
  const submit=document.getElementById("confirmar-compra"); if(submit)submit.disabled=!carrito.length;
}
document.addEventListener("DOMContentLoaded",()=>{
  actualizarContadorCarrito();
  renderizarCarrito();
  renderizarResumenCompra();
});
