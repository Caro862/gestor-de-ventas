
/*@class Venta {
  @constructor
  @param {string} id - Identificador único de la venta.*/

class Venta {
  constructor(id, descripcion, monto, fechaLimite, estado = 'pendiente') {
    this.id = id;
    this.descripcion = descripcion;
    this.monto = parseFloat(monto) || 0;
    this.fechaLimite = fechaLimite;
    this.estado = estado; // 'pendiente', 'en-progreso', 'completada'
  }
}
/*@class GestorVentas, como se encuentra la venta */
class GestorVentas {
  constructor() {
    this.ventas = [];
  }

  agregar(venta) {
    this.ventas = [...this.ventas, venta];
  }
//eliminar venta por id, filtra las ventas que no coinciden con el id proporcionado y actualiza la lista de ventas.//
  eliminar(id) {
    this.ventas = this.ventas.filter(v => v.id !== id);
  }
/* Cambia el estado de una venta por su id. Si la venta existe*/
  cambiarEstado(id, nuevoEstado) {
    const venta = this.ventas.find(v => v.id === id);
    if (venta) {
      venta.estado = nuevoEstado;
    }
  }

  limpiar() {
    this.ventas = [];
  }
}

const gestor = new GestorVentas();
//instancia principal de la clase gventas//
const formTarea = document.querySelector('#form-tarea');
const inputDescripcion = document.querySelector('#input-descripcion');
const inputMonto = document.querySelector('#input-monto');
const inputFechaLimite = document.querySelector('#input-fecha-limite');
const btnLimpiar = document.querySelector('#btn-limpiar');
const btnCargarAPI = document.querySelector('#btn-cargar-api');
const divNotificaciones = document.querySelector('#notificaciones');

/*evento submit*/
formTarea.addEventListener('submit', (e) => {
  e.preventDefault();

  const descripcion = inputDescripcion.value.trim();
  const monto = inputMonto ? inputMonto.value : 0;
  const fecha = inputFechaLimite.value;

  if (!descripcion) return;

  const nuevaVenta = new Venta(Date.now().toString(), descripcion, monto, fecha);

  // Simulación de un proceso//
  setTimeout(() => {
    gestor.agregar(nuevaVenta);
    guardarEnLocalStorage();
    dibujarTablero();
    mostrarNotificacion('Venta agregada con éxito');

    inputDescripcion.value = '';
    if (inputMonto) inputMonto.value = '';
    inputFechaLimite.value = '';
  }, 1000);
});
/*evento click para limpiar el tablero*/
btnLimpiar.addEventListener('click', () => {
  gestor.limpiar();
  guardarEnLocalStorage();
  dibujarTablero();
  mostrarNotificacion('Tablero limpiado');
});

// renderizar el tablero de ventas//
function dibujarTablero() {
  const columnas = document.querySelectorAll('.columna');
  
  columnas.forEach(col => {
    const lista = col.querySelector('.lista-tareas');
    const contador = col.querySelector('.contador');
    lista.innerHTML = '';
    
    const tipoColumna = col.dataset.columna;
    const ventasFiltradas = gestor.ventas.filter(v => v.estado === tipoColumna);

    contador.textContent = ventasFiltradas.length;
/*actualizar ventas*/
    ventasFiltradas.forEach(({ id, descripcion, monto, fechaLimite, estado }) => {
      const tarjeta = document.createElement('div');
      tarjeta.className = 'tarjeta';
      
      const montoHTML = monto ? `<p style="color: #28a745; font-weight: bold;">$${monto.toLocaleString('es-AR')}</p>` : '';
      const fechaHTML = fechaLimite ? `Límite: ${fechaLimite}` : 'Sin fecha';

      tarjeta.innerHTML = `
        <p><strong>${descripcion}</strong></p>
        ${montoHTML}
        <small>${fechaHTML}</small>
        <div class="tarjeta__acciones"></div>
      `;

      const acciones = tarjeta.querySelector('.tarjeta__acciones');

      // Botón Pendiente, segun estado*/
      if (estado !== 'pendiente') {
        const btn = document.createElement('button');
        btn.textContent = '⬅️ Pendiente';
        btn.onclick = () => moverVenta(id, 'pendiente');
        acciones.appendChild(btn);
      }

      // Botón En Progreso
      if (estado !== 'en-progreso') {
        const btn = document.createElement('button');
        btn.textContent = '⏳ Progreso';
        btn.onclick = () => moverVenta(id, 'en-progreso');
        acciones.appendChild(btn);
      }

      // Botón Completada
      if (estado !== 'completada') {
        const btn = document.createElement('button');
        btn.textContent = '✅ Listo';
        btn.onclick = () => moverVenta(id, 'completada');
        acciones.appendChild(btn);
      }

      // Botón Borrar
      const btnBorrar = document.createElement('button');
      btnBorrar.textContent = '🗑️ Borrar';
      btnBorrar.onclick = () => borrarVenta(id);
      acciones.appendChild(btnBorrar);

      // Eventos mouseover / mouseout
      tarjeta.addEventListener('mouseover', () => tarjeta.style.borderColor = '#007bff');
      tarjeta.addEventListener('mouseout', () => tarjeta.style.borderColor = 'transparent');

      lista.appendChild(tarjeta);
    });
  });
}
/** Mueve una venta a un nuevo estado y actualiza el tablero. */
function moverVenta(id, nuevoEstado) {
  gestor.cambiarEstado(id, nuevoEstado);
  guardarEnLocalStorage();
  dibujarTablero();
}
/** Elimina una venta por su ID y actualiza el tablero. */
function borrarVenta(id) {
  gestor.eliminar(id);
  guardarEnLocalStorage();
  dibujarTablero();
}
/*mostrar mensajes flotantes*/
function mostrarNotificacion(mensaje) {
  divNotificaciones.textContent = mensaje;
  divNotificaciones.style.display = 'block';

  setTimeout(() => {
    divNotificaciones.style.display = 'none';
  }, 2000);
}
/*guarda las ventas en el local storage*/

function guardarEnLocalStorage() {
  localStorage.setItem('ventas_tyg', JSON.stringify(gestor.ventas));
}
/*evento click para cargar datos de la API*/
btnCargarAPI.addEventListener('click', async () => {
  try {
    const respuesta = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=3');
    const datosAPI = await respuesta.json();

    datosAPI.forEach(item => {
      const nuevaVentaAPI = new Venta(item.id.toString(), item.title, 1500, '', item.completed ? 'completada' : 'pendiente');
      gestor.agregar(nuevaVentaAPI);
    });

    guardarEnLocalStorage();
    dibujarTablero();
    mostrarNotificacion('Datos de facturación sincronizados');
  } catch (error) {
    console.error('Error con la API:', error);
    mostrarNotificacion('Error al conectar con el servidor');
  }
});

function iniciarApp() {
  const datosGuardados = localStorage.getItem('ventas_tyg');

  if (datosGuardados) {
    const array = JSON.parse(datosGuardados);
    array.forEach(v => gestor.agregar(new Venta(v.id, v.descripcion, v.monto, v.fechaLimite, v.estado)));
    dibujarTablero();
  }
}

iniciarApp();