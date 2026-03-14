/*
  JS CAFETIN CENTRAL :D
*/

/* MODULO 0 — CLAVES DE LOCALSTORAGE */
var LS_PRODUCTOS = "cafetinCentral_productos";
var LS_HISTORIAL = "cafetinCentral_historial";
var LS_CARRITO = "cafetinCentral_carrito";
var LS_PUNTOS = "cafetinCentral_puntos";
var LS_OPERACIONES = "cafetinCentral_operaciones";
var LS_TOTAL_RECAUDADO = "cafetinCentral_totalRecaudado";
var LS_NEXT_ID = "cafetinCentral_nextId";

/* MODULO 0 — HELPERS DE LOCALSTORAGE */

//guardarLS(clave, valor) — convierte a JSON y guarda
function guardarLS(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}
//leerLS(clave, porDefecto) — lee y parshea; si no existe devuelve porDefecto
function leerLS(clave, porDefecto) {
  var dato = localStorage.getItem(clave);
  if (dato === null) return porDefecto;
  return JSON.parse(dato);
}

/* MODULO 0 — DATOS INICIALES Y CARGA DESDE LOCALSTORAGE */

//Usuarios fijos
var usuarios = [
  { usuario: "ClienteUCV", clave: "Central_123", rol: "cliente" },
  { usuario: "caja_01", clave: "Cajero#123", rol: "caja" },
  { usuario: "adminRoot", clave: "cafetinAdmin", rol: "admin" }
];

//Productos por defecto (solo se usan si localStorage está vacío)
var productosIniciales = [
  { id: 1, nombre: "Café Negro", precio: 350.00, categoria: "bebidas", imagen: "imagenes/cafe_negro.jpg" },
  { id: 2, nombre: "Café con Leche", precio: 400.00, categoria: "bebidas", imagen: "imagenes/cafe_leche.jpg" },
  { id: 3, nombre: "Jugo de Naranja", precio: 500.00, categoria: "bebidas", imagen: "imagenes/jugo_naranja.jpg" },
  { id: 4, nombre: "Empanada de Queso", precio: 600.00, categoria: "comidas", imagen: "imagenes/empanada.jpg" },
  { id: 5, nombre: "Sándwich Mixto", precio: 950.00, categoria: "comidas", imagen: "imagenes/sandwich.jpg" },
  { id: 6, nombre: "Tequeños (x3)", precio: 700.00, categoria: "comidas", imagen: "imagenes/tequenos.jpg" },
  { id: 7, nombre: "Torta de Chocolate", precio: 800.00, categoria: "postres", imagen: "imagenes/torta_choco.jpg" },
  { id: 8, nombre: "Quesillo", precio: 650.00, categoria: "postres", imagen: "imagenes/quesillo.jpg" }
];

var historialInicial = [];

//Cargar desde localStorage o usar los valores iniciales
var productos = leerLS(LS_PRODUCTOS, productosIniciales);
var historialCompras = leerLS(LS_HISTORIAL, historialInicial);
var carrito = leerLS(LS_CARRITO, []);
var puntos = leerLS(LS_PUNTOS, 150);
var operacionesCaja = leerLS(LS_OPERACIONES, []);
var totalRecaudado = leerLS(LS_TOTAL_RECAUDADO, 0);
var nextProductoId = leerLS(LS_NEXT_ID, 9);

var usuarioActual = null;

/* MODULO 0 — ARRANQUE */

document.addEventListener("DOMContentLoaded", function () {
document.getElementById("input-clave").addEventListener("keyup", function (e) {
if (e.key === "Enter") validarLogin(); } );
document.getElementById("input-usuario").addEventListener("keyup", function (e) {
if (e.key === "Enter") validarLogin(); } );

//Se sincroniza si hay carrito guardado
actualizarContadorCarrito(); } );

/* MODULO 1 — AUTENTICACION */

function validarLogin() {//Validacion de login y tipo de usuario
  var inputUsuario = document.getElementById("input-usuario").value.trim();
  var inputClave = document.getElementById("input-clave").value;
  var mensajeError = document.getElementById("error-login");

  var usuarioEncontrado = null;
  for (var i = 0; i < usuarios.length; i++) {
  if (usuarios[i].usuario === inputUsuario && usuarios[i].clave === inputClave) {
  usuarioEncontrado = usuarios[i];
  break; } }

  if (usuarioEncontrado === null) {
  mensajeError.classList.remove("oculto");
  document.getElementById("input-clave").value = "";
  return; }

  usuarioActual = usuarioEncontrado;
  mensajeError.classList.add("oculto");

  switch (usuarioActual.rol) {
  case "cliente":
  mostrarPantalla("modulo-cliente");
  document.getElementById("saludo-cliente").textContent = "Bienvenido, " + usuarioActual.usuario;
  puntos = leerLS(LS_PUNTOS, 0); // Sincronizar puntos al iniciar sesión
  renderizarCatalogo();
  renderizarHistorial();
  actualizarPuntos();
  renderizarCarrito();
  actualizarContadorCarrito();
  break;
  case "caja":
  mostrarPantalla("modulo-caja");
  renderizarOperacionesCaja();
  break;
  case "admin":
  mostrarPantalla("modulo-admin");
  renderizarListaAdmin();
  break; }
}

function cerrarSesion() {
  guardarLS(LS_CARRITO, carrito); //Guarda carrito antes de salir
  usuarioActual = null;
  document.getElementById("input-usuario").value = "";
  document.getElementById("input-clave").value = "";

  //Cierra el panel carrito si estaba abierto
  var panel = document.getElementById("panel-carrito");
  if (!panel.classList.contains("oculto")) panel.classList.add("oculto");
  mostrarPantalla("pantalla-login");
}

/* MODULO 2 — CATALOGO (Cliente) */

function renderizarCatalogo() {
  var contenedor = document.getElementById("lista-productos");
  contenedor.innerHTML = "";

  //Lector de filtro activo
  var selectFiltro = document.getElementById("filtro-categoria");
  var categoriaFiltro = selectFiltro ? selectFiltro.value : "todos";

  //Filtra
  var filtrados = [];
  for (var i = 0; i < productos.length; i++) {
  if (categoriaFiltro === "todos" || productos[i].categoria === categoriaFiltro) {
  filtrados.push(productos[i]); } }

  if (filtrados.length === 0) {
  contenedor.innerHTML = "<p class='texto-gris' style='padding:20px;grid-column:1/-1'>No hay productos en esta categoria.</p>";
  return; }

  for (var j = 0; j < filtrados.length; j++) {
  var prod = filtrados[j];

  var tarjeta = document.createElement("div");
  tarjeta.className = "tarjeta-producto";

  var info = document.createElement("div");
  info.className = "tarjeta-info";

  var badge = document.createElement("span");
  badge.className = "tarjeta-categoria badge-cat badge-" + prod.categoria;
  badge.textContent = prod.categoria;

  var nombre = document.createElement("p");
  nombre.className = "tarjeta-nombre";
  nombre.textContent = prod.nombre;

  var precio = document.createElement("p");
  precio.className = "tarjeta-precio";
  precio.textContent = "Bs. " + prod.precio.toFixed(2);

  var boton = document.createElement("button");
  boton.className = "btn-agregar-carrito";
  boton.textContent = "Añadir al carrito";

  (function (pid, btn) {
  btn.addEventListener("click", function () {
  agregarAlCarrito(pid);
  btn.textContent = "Añadido!";
  btn.style.background = "#2e7d32";
  setTimeout(function () {
  btn.textContent = "Añadir al carrito";
  btn.style.background = "";
  }, 900); } );
  })(prod.id, boton);

  info.appendChild(badge);
  info.appendChild(nombre);
  info.appendChild(precio);
  info.appendChild(boton);

  tarjeta.appendChild(info);
  contenedor.appendChild(tarjeta); }
}

function filtrarCatalogo() {
  renderizarCatalogo();
}

/* MODULO 3 — CARRITO (Cliente) */

function agregarAlCarrito(idProducto) {//agrega productos al carrito
  var producto = null;
  for (var i = 0; i < productos.length; i++) {
  if (productos[i].id === idProducto) { producto = productos[i]; break; } }
  if (producto === null) return;

  var existente = null;
  for (var j = 0; j < carrito.length; j++) {
  if (carrito[j].id === idProducto) { existente = carrito[j]; break; } }
  if (existente !== null) {
  existente.cantidad++;
  } else {
  carrito.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 }); }
  guardarLS(LS_CARRITO, carrito);
  actualizarContadorCarrito();
  renderizarCarrito();
  var panel = document.getElementById("panel-carrito");
  if (panel.classList.contains("oculto")) toggleCarrito();
}

function quitarDelCarrito(idProducto) {//elimina productos del carrito
  for (var i = 0; i < carrito.length; i++) {
  if (carrito[i].id === idProducto) {
  carrito[i].cantidad--;
  if (carrito[i].cantidad <= 0) carrito.splice(i, 1);
  break; } }
  guardarLS(LS_CARRITO, carrito);
  actualizarContadorCarrito();
  renderizarCarrito();
}

function renderizarCarrito() {//Control de estado del carrito
  var contenedor = document.getElementById("items-carrito");
  var subtotalElem = document.getElementById("subtotal-carrito");
  contenedor.innerHTML = "";

  if (carrito.length === 0) {
  contenedor.innerHTML = "<p class='carrito-vacio'>El carrito esta vacio.</p>";
  subtotalElem.textContent = "Bs. 0.00";
  return; }

  var subtotal = 0;
  for (var i = 0; i < carrito.length; i++) {
  var item = carrito[i];
  var linea = item.precio * item.cantidad;
  subtotal += linea;

  var div = document.createElement("div");
  div.className = "item-carrito";

  var spanNombre = document.createElement("span");
  spanNombre.className = "item-carrito-nombre";
  spanNombre.textContent = item.nombre;

  var ctrl = document.createElement("div");
  ctrl.className = "item-carrito-cantidad";

  var btnMenos = document.createElement("button");
  btnMenos.className = "btn-cantidad";
  btnMenos.textContent = "-";

  var spanCant = document.createElement("span");
  spanCant.textContent = "x" + item.cantidad;

  var btnMas = document.createElement("button");
  btnMas.className = "btn-cantidad";
  btnMas.textContent = "+";

  (function (pid) {
  btnMenos.addEventListener("click", function () { quitarDelCarrito(pid); });
  btnMas.addEventListener("click", function () { agregarAlCarrito(pid); });
  })(item.id);

  ctrl.appendChild(btnMenos);
  ctrl.appendChild(spanCant);
  ctrl.appendChild(btnMas);

  var spanPrecio = document.createElement("span");
  spanPrecio.className = "item-carrito-precio";
  spanPrecio.textContent = "Bs. " + linea.toFixed(2);

  div.appendChild(spanNombre);
  div.appendChild(ctrl);
  div.appendChild(spanPrecio);
  contenedor.appendChild(div);}
  subtotalElem.textContent = "Bs. " + subtotal.toFixed(2);
}

function actualizarContadorCarrito() {//Contador del carrito
  var total = 0;
  for (var i = 0; i < carrito.length; i++) total += carrito[i].cantidad;
  var badge = document.getElementById("contador-carrito");
  if (badge) badge.textContent = total;
}

function toggleCarrito() {
  document.getElementById("panel-carrito").classList.toggle("oculto");
}

function procesarPedido() {
  if (carrito.length === 0) {
  alert("El carrito esta vacio. Agrega productos antes de continuar.");
  return;
  }

  var total = 0;
  var resumen = "";
  var descripcionLS = "";

  for (var i = 0; i < carrito.length; i++) {
  total += carrito[i].precio * carrito[i].cantidad;
  resumen += " - " + carrito[i].nombre + " x" + carrito[i].cantidad + "\n";
  descripcionLS += (i > 0 ? " + " : "") + carrito[i].nombre + " x" + carrito[i].cantidad;
  }

  var confirmado = confirm(
  "RESUMEN DE TU PEDIDO:\n\n" + resumen +
  "\nTotal: Bs. " + total.toFixed(2) +
  "\n\nConfirmas tu pedido?"
  );
  if (!confirmado) return;

  //Agregar al historial
  historialCompras.unshift({ fecha: obtenerFechaHoy(), descripcion: descripcionLS, monto: total });
  guardarLS(LS_HISTORIAL, historialCompras);

  //Sumar puntos: 1 punto por cada Bs. 50 gastados
  var puntosGanados = Math.floor(total / 50);
  puntos = leerLS(LS_PUNTOS, 0); // Leer valor actual antes de sumar
  puntos += puntosGanados;
  guardarLS(LS_PUNTOS, puntos);

  // Vaciar carrito
  carrito = [];
  guardarLS(LS_CARRITO, carrito);

  actualizarContadorCarrito();
  renderizarCarrito();
  renderizarHistorial();
  actualizarPuntos();
  toggleCarrito();

  alert(
  "Pedido confirmado!\n" +
  "Pasa por la caja para pagar.\n\n" +
  "Ganaste " + puntosGanados + " puntos. Total acumulado: " + puntos + " puntos."
  );
}

/* MODULO 4 — HISTORIAL Y PUNTOS (Cliente) */

function renderizarHistorial() {
  var contenedor = document.getElementById("lista-historial");
  contenedor.innerHTML = "";

  // Filtrar entradas vacías (legado del historialInicial con {})
  var historialValido = historialCompras.filter(function(c) {
    return c && c.fecha && c.descripcion && typeof c.monto === "number";
  });

  if (historialValido.length === 0) {
  contenedor.innerHTML = "<p class='texto-gris'>No tienes compras anteriores.</p>";
  return;
  }

  for (var i = 0; i < historialValido.length; i++) {
  var compra = historialValido[i];
  var div = document.createElement("div");
  div.className = "historial-item";
  div.innerHTML =
  "<p class='historial-fecha'>Fecha: " + compra.fecha + "</p>" +
  "<p class='historial-descripcion'>" + compra.descripcion + "</p>" +
  "<p class='historial-monto'>Total: Bs. " + compra.monto.toFixed(2) + "</p>";
  contenedor.appendChild(div);
  }
}

function actualizarPuntos() {//Update de puntos de lealtad
  puntos = leerLS(LS_PUNTOS, 0); // Siempre leer el valor mas reciente del LS
  var elem = document.getElementById("puntos-valor-display");
  if (elem) elem.textContent = puntos + " puntos";
}

/* MODULO 5 — CAJA */

function emitirRecibo() {//Funcion q dicta practicamente toda la funcionalidad del modulo caja
  var nombreCliente = document.getElementById("caja-nombre-cliente").value.trim();
  var productosDesc = document.getElementById("caja-productos").value.trim();
  var montoStr = document.getElementById("caja-monto").value.trim();
  var metodoPago = document.getElementById("caja-metodo-pago").value;

  if (nombreCliente === "") { alert("Ingresa el nombre del cliente."); return; }
  if (productosDesc === "") { alert("Describe los productos del pedido."); return; }
  if (montoStr === "" || parseFloat(montoStr) <= 0) { alert("Ingresa un monto valido."); return; }

  var monto = parseFloat(montoStr);
  var nuevaOp = {
  cliente: nombreCliente,
  detalle: productosDesc,
  monto: monto,
  metodo: metodoPago,
  hora: obtenerHoraActual(),
  fecha: obtenerFechaHoy()
  };

  operacionesCaja.push(nuevaOp);
  totalRecaudado += monto;

  guardarLS(LS_OPERACIONES, operacionesCaja);
  guardarLS(LS_TOTAL_RECAUDADO, totalRecaudado);

  alert(
  "RECIBO EMITIDO\nGracias por su compra!\n\n" +
  "Cliente: " + nombreCliente + "\n" +
  "Productos: " + productosDesc + "\n" +
  "Monto: Bs. " + monto.toFixed(2)+ "\n" +
  "Metodo: " + metodoPago + "\n" +
  "Hora: " + nuevaOp.hora
  );

  renderizarOperacionesCaja();
  document.getElementById("caja-nombre-cliente").value = "";
  document.getElementById("caja-productos").value = "";
  document.getElementById("caja-monto").value = "";
}

function renderizarOperacionesCaja() {
  var lista = document.getElementById("lista-operaciones");
  lista.innerHTML = "";

  if (operacionesCaja.length === 0) {
  lista.innerHTML = "<p class='texto-gris'>Aun no hay operaciones registradas.</p>";
  } else {
  for (var i = 0; i < operacionesCaja.length; i++) {
  var op = operacionesCaja[i];
  var div = document.createElement("div");
  div.className = "operacion-item";
  div.innerHTML =
  "<strong>" + op.cliente + " - " + op.hora + "</strong><br>" +
  "<span>" + op.detalle + "</span><br>" +
  "<span>Bs. " + op.monto.toFixed(2) + " | " + op.metodo + "</span>";
  lista.appendChild(div); } 
  }
  document.getElementById("total-recaudado").textContent = "Bs. " + totalRecaudado.toFixed(2);
}

function cerrarTurno() {
  var confirmar = confirm(
  "Cerrar el turno?\n" +
  "Total recaudado: Bs. " + totalRecaudado.toFixed(2) + "\n\n" +
  "Las operaciones del turno seran borradas.");
  if (!confirmar) return;
  operacionesCaja = [];
  totalRecaudado = 0;
  guardarLS(LS_OPERACIONES, operacionesCaja);
  guardarLS(LS_TOTAL_RECAUDADO, totalRecaudado);
  renderizarOperacionesCaja();
  alert("Turno cerrado correctamente.");
}

/* MODULO 6 — ADMIN */

function agregarProductoAdmin() { //Agrega productos xD
  var nombre = document.getElementById("admin-nombre").value.trim();
  var precioStr = document.getElementById("admin-precio").value.trim();
  var categoria = document.getElementById("admin-categoria").value;
  var imagen = document.getElementById("admin-imagen").value.trim();
  var mensaje = document.getElementById("msg-admin");

  if (nombre === "") { alert("El nombre no puede estar vacio."); return; }
  if (precioStr === "" || parseFloat(precioStr) <= 0) { alert("Ingresa un precio valido."); return; }
  if (imagen === "") imagen = "imagenes/placeholder.jpg";

  var nuevoProducto = {
  id: nextProductoId,
  nombre: nombre,
  precio: parseFloat(precioStr),
  categoria: categoria,
  imagen: imagen
  };

  nextProductoId++;
  productos.push(nuevoProducto);

  guardarLS(LS_PRODUCTOS, productos);
  guardarLS(LS_NEXT_ID, nextProductoId);

  renderizarListaAdmin();

  document.getElementById("admin-nombre").value = "";
  document.getElementById("admin-precio").value = "";
  document.getElementById("admin-imagen").value = "";

  mensaje.classList.remove("oculto");
  setTimeout(function () { mensaje.classList.add("oculto"); }, 3000);
}

function eliminarProducto(idProducto) { //Remueve produstos del catalogo
  if (!confirm("Eliminar este producto del menu?")) return;
  for (var i = 0; i < productos.length; i++) {
  if (productos[i].id === idProducto) { productos.splice(i, 1); break; }
  }
  guardarLS(LS_PRODUCTOS, productos);
  renderizarListaAdmin();
}

function resetearDatos() { //Boton de auto destruccion :)
  if (!confirm("ADVERTENCIA: Esto borrara todos los datos guardados (productos, historial, carrito, operaciones). Esta accion no se puede deshacer. Continuar?")) return;
  localStorage.removeItem(LS_PRODUCTOS);
  localStorage.removeItem(LS_HISTORIAL);
  localStorage.removeItem(LS_CARRITO);
  localStorage.removeItem(LS_PUNTOS);
  localStorage.removeItem(LS_OPERACIONES);
  localStorage.removeItem(LS_TOTAL_RECAUDADO);
  localStorage.removeItem(LS_NEXT_ID);
  alert("Datos reseteados. La pagina se recargara.");
  window.location.reload();
}

function renderizarListaAdmin() {
  var contenedor = document.getElementById("admin-lista-productos");
  contenedor.innerHTML = "";

  var contador = document.getElementById("admin-contador-productos");
  if (contador) contador.textContent = "(" + productos.length + " productos)";

  if (productos.length === 0) {
  contenedor.innerHTML = "<p class='texto-gris'>No hay productos en el catalogo.</p>";
  return; }

  for (var i = 0; i < productos.length; i++) {
  var prod = productos[i];

  var div = document.createElement("div");
  div.className = "admin-producto-item";

  var img = document.createElement("img");
  img.src = prod.imagen; img.alt = prod.nombre; img.className = "admin-producto-img";
  img.onerror = function () { this.style.display = "none"; };

  var info = document.createElement("div");
  info.className = "admin-producto-info";
  info.innerHTML =
  "<p class='admin-producto-nombre'>" + prod.nombre + "</p>" +
  "<p class='admin-producto-precio'>Bs. " + prod.precio.toFixed(2) + "</p>" +
  "<p class='admin-producto-cat'>" + prod.categoria + " - ID: " + prod.id + "</p>";

  var btnEliminar = document.createElement("button");
  btnEliminar.className = "btn-eliminar";
  btnEliminar.textContent = "Eliminar";

  (function (pid) {
  btnEliminar.addEventListener("click", function () { eliminarProducto(pid); });
  })(prod.id);

  div.appendChild(img);
  div.appendChild(info);
  div.appendChild(btnEliminar);
  contenedor.appendChild(div); }
}

/* UTILIDADES GENERALES */

//Aqui agrupamos funcionalidades generales q reutilizamos en distintos modulos
function mostrarPantalla(idPantalla) {
  var pantallas = ["pantalla-login", "modulo-cliente", "modulo-caja", "modulo-admin"];
  for (var i = 0; i < pantallas.length; i++) {
  var elem = document.getElementById(pantallas[i]);
  if (pantallas[i] === idPantalla) {
  elem.classList.remove("oculto");
  elem.style.display = "flex";
  } else {
  elem.classList.add("oculto");
  elem.style.display = "none"; }
  }
}

function mostrarTab(idTab, botonActivo) {
  var contenidos = document.querySelectorAll(".tab-contenido");
  for (var i = 0; i < contenidos.length; i++) contenidos[i].classList.remove("activo");
  var botones = document.querySelectorAll(".tab");
  for (var j = 0; j < botones.length; j++) botones[j].classList.remove("activo");
  document.getElementById(idTab).classList.add("activo");
  botonActivo.classList.add("activo"); 
}

function obtenerHoraActual() {
  var d = new Date();
  return d.getHours().toString().padStart(2,"0") + ":" +
  d.getMinutes().toString().padStart(2,"0") + ":" +
  d.getSeconds().toString().padStart(2,"0");
}

function obtenerFechaHoy() {
  var d = new Date();
  return d.getDate().toString().padStart(2,"0") + "/" +
  (d.getMonth()+1).toString().padStart(2,"0") + "/" +
  d.getFullYear();
}