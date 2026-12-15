const formulario = document.getElementById("form-presupuesto");
const inputDinero = document.getElementById("dinero");
const inputPrecio = document.getElementById("precio-viaje");
const selectMoneda = document.getElementById("moneda");
const inputDias = document.getElementById("dias");
const inputGastoDiario = document.getElementById("gasto-diario");
const mensajeError = document.getElementById("mensaje-error");
const mensajeCargando = document.getElementById("mensaje-cargando");
const cajaResultado = document.getElementById("resultado");
const resCambio = document.getElementById("res-cambio");
const resPrecio = document.getElementById("res-precio");
const resViaje = document.getElementById("res-viaje");
const resTotalEuros = document.getElementById("res-total-euros");
const resTotalMoneda = document.getElementById("res-total-moneda");
const resBalance = document.getElementById("res-balance");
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

    let textoDinero = inputDinero.value;
    let textoPrecio = inputPrecio.value;
    let moneda = selectMoneda.value;
    let textoDias = inputDias.value;
    let textoGasto = inputGastoDiario.value;

    if (textoPrecio === "") {
        mostrarError("Introduce el precio del viaje en euros.");
        return;
    }

    let precioViaje = Number(textoPrecio);

    if (precioViaje <= 0) {
        mostrarError("El precio del viaje tiene que ser mayor que 0.");
        return;
    }

    let dinero = 0;

    if (textoDinero !== "") {
        dinero = Number(textoDinero);
        if (dinero <= 0) {
            mostrarError("El dinero disponible tiene que ser mayor que 0.");
            return;
        }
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
        const respuesta = await fetch("https://api.frankfurter.dev/v1/latest?base=EUR");
        if (!respuesta.ok) {
            throw new Error("Error HTTP: " + respuesta.status);
        }

        const datos = await respuesta.json();
        let tipoCambio = datos.rates[moneda];

        if (!tipoCambio) {
            throw new Error("Moneda no disponible");
        }

        let precioMoneda = precioViaje * tipoCambio;

        resCambio.textContent = "Cambio actual: 1 EUR = " + tipoCambio + " " + moneda;
        resPrecio.textContent = "Precio del viaje: " + precioViaje.toFixed(2) + " EUR (" + precioMoneda.toFixed(2) + " " + moneda + ")";

        let totalEuros = precioViaje;

        if (textoDias !== "" && textoGasto !== "") {
            let gastoViaje = dias * gastoDiario;
            totalEuros = precioViaje + gastoViaje;
            let totalMoneda = totalEuros * tipoCambio;

            resViaje.textContent = "Gasto de " + dias + " días (" + gastoDiario.toFixed(2) + " EUR/día): " + gastoViaje.toFixed(2) + " EUR";
            resTotalEuros.textContent = "Coste total del viaje en euros: " + totalEuros.toFixed(2) + " EUR";
            resTotalMoneda.textContent = "Coste total del viaje en " + moneda + ": " + totalMoneda.toFixed(2) + " " + moneda;

            resViaje.hidden = false;
            resTotalEuros.hidden = false;
            resTotalMoneda.hidden = false;
        } else {
            resViaje.hidden = true;
            resTotalEuros.hidden = true;
            resTotalMoneda.hidden = true;
        }

        if (textoDinero !== "") {
            let diferencia = dinero - totalEuros;
            if (diferencia >= 0) {
                let sobraMoneda = diferencia * tipoCambio;
                resBalance.textContent = "Con tus " + dinero.toFixed(2) + " EUR te sobran " + diferencia.toFixed(2) + " EUR (" + sobraMoneda.toFixed(2) + " " + moneda + ").";
                resBalance.setAttribute("class", "balance-ok");
            } else {
                let falta = totalEuros - dinero;
                let faltaMoneda = falta * tipoCambio;
                resBalance.textContent = "Con tus " + dinero.toFixed(2) + " EUR te faltan " + falta.toFixed(2) + " EUR (" + faltaMoneda.toFixed(2) + " " + moneda + ").";
                resBalance.setAttribute("class", "balance-falta");
            }
            resBalance.hidden = false;
        } else {
            resBalance.hidden = true;
        }

        resFecha.textContent = "Datos del día " + datos.date;
        cajaResultado.hidden = false;
    } catch (error) {
        mostrarError("No se ha podido cargar el cambio de moneda. Inténtalo más tarde.");
        console.log(error.message);
    } finally {
        mensajeCargando.hidden = true;
    }
}

formulario.addEventListener("submit", calcularPresupuesto);
