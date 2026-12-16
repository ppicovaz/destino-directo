const nombresContinentes = {
    Europe: "Europa",
    Americas: "América",
    Asia: "Asia",
    Africa: "África",
    Oceania: "Oceanía",
    Polar: "Antártida"
};
async function cargarPais() {
    const parametros = new URLSearchParams(window.location.search);
    const codigo = parametros.get("pais");
    const mensaje = document.getElementById("mensaje");

    try {
        const url = "https://countries.dev/alpha/" + codigo + "?fields=name,translations,capital,population,currencies,region,flags,latlng";
        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error("Error HTTP: " + respuesta.status);
        }

        const datos = await respuesta.json();

        document.getElementById("nombre").textContent = datos.translations.es;

        if (datos.capital) {
            document.getElementById("capital").textContent = datos.capital;
        }
        else {
            document.getElementById("capital").textContent = "No tiene";
        }

        document.getElementById("poblacion").textContent = datos.population.toLocaleString("es-ES");
        if (datos.currencies) {
            document.getElementById("moneda").textContent = datos.currencies[0].name;
        } else {
            document.getElementById("moneda").textContent = "No tiene";
        }
        document.getElementById("continente").textContent = nombresContinentes[datos.region];
        document.getElementById("bandera").src = "https://flagcdn.com/w320/" + codigo.toLowerCase() + ".png";

        const urlTiempo = "https://api.open-meteo.com/v1/forecast?latitude=" + datos.latlng[0] + "&longitude=" + datos.latlng[1] + "&current=temperature_2m,wind_speed_10m";
        const respuestaTiempo = await fetch(urlTiempo);

        if (!respuestaTiempo.ok) {
            throw new Error("Error HTTP: " + respuestaTiempo.status);
        }

        const tiempo = await respuestaTiempo.json();

        document.getElementById("temperatura").textContent = tiempo.current.temperature_2m + " °C";
        document.getElementById("viento").textContent = tiempo.current.wind_speed_10m + " km/h";
        mensaje.textContent = "";
    } catch (error) {
        mensaje.textContent = "No se ha podido cargar el país.";
        console.log(error.message);
    }
}

cargarPais();