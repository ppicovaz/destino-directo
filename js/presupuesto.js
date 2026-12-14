const formulario = document.getElementById("form-presupuesto");
const inputCantidad = document.getElementById("cantidad");
const selectMoneda = document.getElementById("moneda");
const inputDias = document.getElementById("dias");
const inputGastoDiario = document.getElementById("gasto-diario");
const mensajeError = document.getElementById("mensaje-error");
const mensajeCargando = document.getElementById("mensaje-cargando");
const cajaResultado = document.getElementById("resultado");
const resCambio = document.getElementById("res-cambio");
const resConversion = document.getElementById("res-conversion");
const resViaje = document.getElementById("res-viaje");
const resTotalEuros = document.getElementById("res-total-euros");
const resTotalMoneda = document.getElementById("res-total-moneda");
const resFecha = document.getElementById("res-fecha");

function mostrarError(texto) {
    mensajeError.textContent = texto;
    mensajeError.hidden = false;
}

async function calcularPresupuesto(evento) {
    evento.preventDefault();

    mensajeError.textContent = "";
    mensajeError.hidden = true;
    cajaResultado.hidden = true;

    let textoCantidad = inputCantidad.value;
    let moneda = selectMoneda.value;
    let textoDias = inputDias.value;
    let textoGasto = inputGastoDiario.value;

    if (textoCantidad === "") {
        mostrarError("Introduce una cantidad en euros.");
        return;
    }

    let cantidad = Number(textoCantidad);

    if (cantidad <= 0) {
        mostrarError("La cantidad tiene que ser mayor que 0.");
        return;
    }

    let dias = 0;
    let gastoDiario = 0;

    if (textoDias !== "" && textoGasto === "") {
        mostrarError("Si pones los días, pon también el gasto diario.");
        return;
    }

    if (textoDias === "" && textoGasto !== "") {
        mostrarError("Si pones el gasto diario, pon también los días.");
        return;
    }

    if (textoDias !== "") {
        dias = Number(textoDias);
        if (dias <= 0) {
            mostrarError("Los días de viaje tienen que ser mayores que 0.");
            return;
        }
    }

    if (textoGasto !== "") {
        gastoDiario = Number(textoGasto);
        if (gastoDiario <= 0) {
            mostrarError("El gasto diario tiene que ser mayor que 0.");
            return;
        }
    }

    mensajeCargando.hidden = false;

    try {
        const respuesta = await fetch("https://api.frankfurter.app/latest?from=EUR");
        if (!respuesta.ok) {
            throw new Error("Error HTTP: " + respuesta.status);
        }

        const datos = await respuesta.json();
        let tipoCambio = datos.rates[moneda];

        if (!tipoCambio) {
            throw new Error("Moneda no disponible");
        }

        let cantidadCambiada = cantidad * tipoCambio;

        resCambio.textContent = "Cambio actual: 1 EUR = " + tipoCambio + " " + moneda;
        resConversion.textContent = cantidad.toFixed(2) + " EUR equivalen a " + cantidadCambiada.toFixed(2) + " " + moneda;

        if (textoDias !== "" && textoGasto !== "") {
            let gastoViaje = dias * gastoDiario;
            let totalEuros = cantidad + gastoViaje;
            let totalMoneda = totalEuros * tipoCambio;

            resViaje.textContent = "Gasto de " + dias + " días (" + gastoDiario.toFixed(2) + " EUR/día): " + gastoViaje.toFixed(2) + " EUR";
            resTotalEuros.textContent = "Presupuesto total estimado en euros: " + totalEuros.toFixed(2) + " EUR";
            resTotalMoneda.textContent = "Presupuesto total en " + moneda + ": " + totalMoneda.toFixed(2) + " " + moneda;

            resViaje.hidden = false;
            resTotalEuros.hidden = false;
            resTotalMoneda.hidden = false;
        } else {
            resViaje.hidden = true;
            resTotalEuros.hidden = true;
            resTotalMoneda.hidden = true;
        }

        resFecha.textContent = "Datos del día " + datos.date;
        cajaResultado.hidden = false;
    } catch (error) {
        mostrarError("No se ha podido cargar el cambio de moneda. Inténtalo más tarde.");
    } finally {
        mensajeCargando.hidden = true;
    }
}

formulario.addEventListener("submit", calcularPresupuesto);
