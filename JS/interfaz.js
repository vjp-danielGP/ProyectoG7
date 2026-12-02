import { Biblioteca } from "./biblioteca.js";
import { ordenar, fechaLegible, diasDesde } from "./logica.js";
import { Videojuego } from "./videojuego.js";

let biblioteca = null;

async function cargarVideojuegos() {
  const respuesta = await fetch("datos/videojuegos.json");

  if (!respuesta.ok) {
    throw new Error("Error " + respuesta.status);
  }

  return await respuesta.json();
}

const estadoCarga = document.querySelector("#estadoCarga");
async function iniciar() {
  estadoCarga.textContent = "Cargando...";
  try {
    const lista = await cargarVideojuegos();
    biblioteca = Biblioteca.desdeDatos(lista);
    estadoCarga.textContent = "";
    actualizar();
  } catch (error) {
    estadoCarga.textContent = "No se pudieron cargar los videojuegos";
  }
}

iniciar();


const DIAS_RECIENTE = 2190; // 6 años
const puntuacionBueno = 97;

let textoBuscado = "";
let criterio = "ninguno";

// ========================= SPRINT 1 =========================

// Reto 2

const listado = document.querySelector("#listado");

let totalJuegos = 0;

function crearTarjeta(juego) {
  const tarjeta = document.createElement("article");
  tarjeta.classList.add("tarjeta");

  const titulo = document.createElement("h3");
  titulo.textContent = juego.Titulo;

  const datos = document.createElement("p");
  datos.textContent = juego.descripcion();//`${juego.Desarrollador} - ${juego.Genero} - ${juego.Puntuacion}`;

  const fecha = document.createElement("p");
  fecha.classList.add("fecha");
  fecha.textContent = fechaLegible(juego.Año);
  if (diasDesde(juego.Año) <= DIAS_RECIENTE) {
    tarjeta.classList.add("reciente");
  }

  if (juego.esBueno(puntuacionBueno)) {
    tarjeta.classList.add("bueno");
  }

  tarjeta.append(titulo, datos, fecha);

  return tarjeta;
}

const resumen = document.querySelector("#resumen");

function pintar(lista) {
  listado.replaceChildren();
  totalJuegos = 0;
  for (const juego of lista) {
    listado.append(crearTarjeta(juego));
    totalJuegos++;
  }

  if (lista.length > 0) {
    resumen.textContent = `Mostrando ${totalJuegos} de ${biblioteca.total} videojuegos`;
  } else {
    resumen.textContent = `No hay videojuegos que contengan ${buscador.value}`;
  }

}

function pintarEstadisticas() {
  const panel = document.querySelector("#estadisticas");
  panel.replaceChildren();
  const datos = biblioteca.estadisticas();
  if (datos === null) {
    //aviso
    return;
  }
  const lineas = [
    `Máxima puntuación: ${datos.maxP}`,
    `Puntuación media: ${datos.media}`,
    `Puntuación media de Nintendo: ${datos.mediaNintendo}`
  ];

  for (const l of lineas) {
    const elemento = document.createElement("li");
    elemento.textContent = l;
    panel.append(elemento);
  }

}

function actualizar() {
  if (biblioteca === null) {
    return; // los datos aún no han llegado
  }
  const encontrados = biblioteca.buscar(textoBuscado);
  const ordenados = ordenar(encontrados, criterio);
  pintarEstadisticas();
  pintar(ordenados);
}

let buscador = document.querySelector("#buscador");
let ordenPuntuacion = document.querySelector("#ordenPuntuacion");
let ordenNombre = document.querySelector("#ordenNombre");
let ordenFecha = document.querySelector("#ordenFecha");

buscador.addEventListener("input", () => {
  textoBuscado = buscador.value;
  actualizar();
});

ordenNombre.addEventListener("click", () => {
  elegirOrden("nombre")
});

ordenPuntuacion.addEventListener("click", () => {
  elegirOrden("puntuacion")
});

ordenFecha.addEventListener("click", () => {
  elegirOrden("fecha")
})

// Retos sesión 12
// Parte A - Reto 1
// A1 - Guardar y leer una cookie

function guardarCookie(nombre, valor, dias) {
  const segundos = dias * 24 * 60 * 60;
  const texto = encodeURIComponent(valor);
  document.cookie = `${nombre}=${texto}; max-age=${segundos}; path=/`;
}

function leerCookie(nombre) {
  const partes = document.cookie.split("; ");
  for (const parte of partes) {
    const [clave, valor] = parte.split("=");
    if (clave === nombre) {
      return decodeURIComponent(valor);
    }
  }
  return null;
}

// A2 - Guardar el orden al pulsar un botón
function elegirOrden(nuevo) {
  criterio = nuevo;
  guardarCookie("orden", criterio, 30);
  actualizar();
}

// A3 - Aplicar orden al cargar

criterio = leerCookie("orden") ?? "ninguno";
actualizar();

// D - Campo validado con expresión regular
const PATRON_TITULO = /^.{2,40}$/;

const formulario = document.querySelector("#anadir");

const campo = document.querySelector("#campo");

const alerta = document.querySelector("#alerta");

formulario.addEventListener("submit", (event) => {
  event.preventDefault(); // Evita que la página recargue
  const titulo = campo.value.trim();

  if (!PATRON_TITULO.test(titulo)) {
    alerta.textContent = "Error al añadir, debe tener entre 2 y 40 caracteres";
    return;
  }

  biblioteca.añadir(new Videojuego({
    Titulo: titulo,
    Desarrollador: "Desconocido",
    Año: new Date().toISOString().slice(0, 10),
    Genero: "Desconocido",
    Puntuacion: 0,
    Estado: "Pendiente",
  }));

  alerta.textContent = "";

  actualizar();

});