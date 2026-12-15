const URL_API = "https://countries.dev/countries?fields=name,region,capital,population,flags,alpha2Code,translations";

const formBusqueda = document.querySelector("#form-busqueda");
const inputNombre = document.querySelector("#input-nombre");
const selectContinente = document.querySelector("#select-continente");
const btnLimpiar = document.querySelector("#btn-limpiar");
const mensajeEstado = document.querySelector("#mensaje-estado");
const gridDestinos = document.querySelector("#grid-destinos");

const nombresContinentes = {
  Europe: "Europa",
  Americas: "América",
  Asia: "Asia",
  Africa: "África",
  Oceania: "Oceanía",
  Polar: "Antártida",
  Antarctic: "Antártida",
  "Antarctic Ocean": "Antártida"
};

let todosLosPaises = [];

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .replaceAll("á", "a")
    .replaceAll("é", "e")
    .replaceAll("í", "i")
    .replaceAll("ó", "o")
    .replaceAll("ú", "u")
    .replaceAll("ü", "u")
    .replaceAll("ñ", "n");
}

function obtenerNombreEspanol(pais) {
  if (pais.translations && pais.translations.es) {
    return pais.translations.es;
  }
  return pais.name;
}

function mostrarMensaje(texto, esError = false) {
  mensajeEstado.textContent = texto;
  if (esError) {
    mensajeEstado.classList.add("error");
  } else {
    mensajeEstado.classList.remove("error");
  }
}

function obtenerUrlBandera(pais) {
  if (pais.flags && pais.flags.png && pais.flags.png.includes("flagcdn.com")) {
    return pais.flags.png;
  }
  if (pais.alpha2Code) {
    return `https://flagcdn.com/w320/${pais.alpha2Code.toLowerCase()}.png`;
  }
  if (pais.flags && pais.flags.svg) {
    return pais.flags.svg;
  }
  return "";
}

function crearTarjetaPais(pais) {
  const nombreEs = obtenerNombreEspanol(pais);
  const continenteEs = nombresContinentes[pais.region] || pais.region || "Sin continente";
  const capital = pais.capital || "Sin capital";
  const poblacion =
    pais.population !== undefined ? pais.population.toLocaleString("es-ES") : "No disponible";

  const enlace = document.createElement("a");
  enlace.href = `pais.html?pais=${encodeURIComponent(pais.alpha2Code)}`;
  enlace.className = "tarjeta tarjeta-destino";

  const urlBandera = obtenerUrlBandera(pais);
  if (urlBandera) {
    const bandera = document.createElement("img");
    bandera.src = urlBandera;
    bandera.alt = `Bandera de ${nombreEs}`;
    bandera.className = "bandera-destino";
    bandera.loading = "lazy";
    bandera.addEventListener(
      "error",
      () => {
        if (pais.flags && pais.flags.svg && bandera.src !== pais.flags.svg) {
          bandera.src = pais.flags.svg;
        }
      },
      { once: true }
    );
    enlace.appendChild(bandera);
  }

  const titulo = document.createElement("h2");
  titulo.textContent = nombreEs;

  const etiqueta = document.createElement("span");
  etiqueta.className = "etiqueta-continente";
  etiqueta.textContent = continenteEs;

  const infoCapital = document.createElement("p");
  infoCapital.textContent = `Capital: ${capital}`;

  const infoPoblacion = document.createElement("p");
  infoPoblacion.textContent = `Población: ${poblacion} hab.`;

  enlace.appendChild(titulo);
  enlace.appendChild(etiqueta);
  enlace.appendChild(infoCapital);
  enlace.appendChild(infoPoblacion);

  return enlace;
}

function mostrarDestinos(listaPaises) {
  gridDestinos.textContent = "";

  if (listaPaises.length === 0) {
    mostrarMensaje("No se encontró ningún país con ese nombre o continente.");
    return;
  }

  for (const pais of listaPaises) {
    const tarjeta = crearTarjetaPais(pais);
    gridDestinos.appendChild(tarjeta);
  }

  const etiqueta = listaPaises.length === 1 ? "destino" : "destinos";
  mostrarMensaje(`Mostrando ${listaPaises.length} ${etiqueta}.`);
}

function filtrarDestinos() {
  const textoBusqueda = normalizarTexto(inputNombre.value.trim());
  const continenteElegido = selectContinente.value;

  const resultados = todosLosPaises.filter((pais) => {
    const nombreEs = normalizarTexto(obtenerNombreEspanol(pais));
    const nombreEn = normalizarTexto(pais.name);
    const coincideNombre =
      textoBusqueda === "" ||
      nombreEs.includes(textoBusqueda) ||
      nombreEn.includes(textoBusqueda);

    const coincideContinente =
      continenteElegido === "" || pais.region === continenteElegido;

    return coincideNombre && coincideContinente;
  });

  mostrarDestinos(resultados);
}

async function cargarDestinos() {
  mostrarMensaje("Cargando destinos...");
  gridDestinos.textContent = "";

  try {
    const respuesta = await fetch(URL_API);
    if (!respuesta.ok) {
      throw new Error(`Error al consultar la API (${respuesta.status})`);
    }

    const datos = await respuesta.json();
    todosLosPaises = datos.sort((a, b) =>
      obtenerNombreEspanol(a).localeCompare(obtenerNombreEspanol(b), "es")
    );

    mostrarDestinos(todosLosPaises);
  } catch (error) {
    mostrarMensaje(
      "No se pudieron cargar los destinos. Revisa tu conexión y pulsa «Ver todos» para reintentar.",
      true
    );
  }
}

formBusqueda.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nombre = inputNombre.value.trim();
  const continente = selectContinente.value;

  if (nombre === "" && continente === "") {
    mostrarMensaje("Escribe el nombre de un país o selecciona un continente para buscar.", true);
    return;
  }

  if (todosLosPaises.length === 0) {
    await cargarDestinos();
    if (todosLosPaises.length === 0) {
      return;
    }
  }

  filtrarDestinos();
});

selectContinente.addEventListener("change", () => {
  if (todosLosPaises.length > 0) {
    filtrarDestinos();
  }
});

btnLimpiar.addEventListener("click", async () => {
  inputNombre.value = "";
  selectContinente.value = "";

  if (todosLosPaises.length === 0) {
    await cargarDestinos();
    return;
  }

  mostrarDestinos(todosLosPaises);
});

cargarDestinos();
