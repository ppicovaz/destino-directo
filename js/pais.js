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
        document.getElementById("capital").textContent = datos.capital;
        document.getElementById("poblacion").textContent = datos.population;
        document.getElementById("moneda").textContent = datos.currencies[0].name;
        document.getElementById("continente").textContent = datos.region;
        document.getElementById("bandera").src = datos.flags.png;

        mensaje.textContent = "";
    } catch (error) {
        mensaje.textContent = "No se ha podido cargar el país.";
        console.log(error.message);
    }
}

cargarPais();