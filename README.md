# Destino Directo

## Descripción
Destino Directo es una web de viajes hecha por Pablo, Miguel y Gonzalo. Sirve para buscar países, consultar sus datos y el tiempo que hace ahora mismo, y calcular el presupuesto de un viaje pasando de euros a otra moneda.

## Cómo ejecutarlo
Como la web hace peticiones fetch a varias APIs, hay que abrir la terminal en la carpeta del proyecto y lanzar un servidor local con:

```
python -m http.server 8000
```

Y después solo hay que abrir http://localhost:8000 en el navegador.

## Páginas

### index.html
Es la portada de la web. Arriba sale el menú común con Inicio marcado, luego una caja de bienvenida con el botón "Ver destinos" que te lleva a destinos.html (el buscador de destinos), y debajo cuatro tarjetas de destinos recomendados (España, Japón, Italia e Islandia). Cada tarjeta tiene su foto, un texto corto y el botón "Ver país", que abre pais.html pasándole el código del país en la URL (pais.html?pais=ES, JP, IT e IS).

### destinos.html
Al entrar carga el listado completo de países desde la API de countries.dev y los ordena alfabéticamente en español. Incluye un buscador para filtrar por nombre (funciona tanto en español como en inglés, sin importar mayúsculas ni tildes) y un desplegable para filtrar por continente (Europa, América, Asia, África y Oceanía), además de un botón "Ver todos" para limpiar los filtros y volver a mostrar todos los resultados. Cada país se muestra en una tarjeta clicable con su bandera, nombre en español, etiqueta de continente, capital y población, y al pulsar lleva a pais.html?pais=CODIGO.

### pais.html
Lee el código del país desde la URL. Con ese código hace dos fetch: el primero a countries.dev para traer el nombre en español, la capital, la población, el continente, la moneda y las coordenadas aunque estas no se muestren, mientras la bandera se carga desde flagcdn. Con la latitud y longitud que devuelve hace el segundo fetch a Open-Meteo para mostrar la temperatura actual en °C y el viento en km/h.

### presupuesto.html
Tiene un formulario donde puedes poner cuánto dinero tienes disponible (es opcional), el precio del viaje en euros, elegir la moneda de destino entre 9 divisas (USD, GBP, JPY, CHF, MXN, CAD, AUD, BRL e ISK) y, si quieres, meter los días de viaje y el gasto diario estimado en euros. Al pulsar en "Calcular", el script comprueba que los números sean válidos, pide el cambio del euro a la API de Frankfurter (https://api.frankfurter.dev/v1/latest?base=EUR) y saca en una tarjeta el tipo de cambio, el precio del viaje en euros y en la moneda elegida, el coste total sumando los días (si los pusiste) y cuánto dinero te sobra o te falta según lo que tienes, junto con la fecha de los datos.

## APIs usadas
- countries.dev: devuelve la lista de países en destinos.html y los datos y coordenadas de cada país en pais.html.
- Open-Meteo: devuelve la temperatura y la velocidad del viento actuales en pais.html a partir de la latitud y longitud del país.
- Frankfurter: devuelve los tipos de cambio actualizados desde el euro en presupuesto.html para calcular las conversiones y el presupuesto total.
- flagcdn: sirve las imágenes de las banderas en destinos.html (con respaldo a SVG si alguna falla) y en pais.html a partir del código de cada país.

## Estilos y responsive
Toda la web comparte un mismo archivo css/estilos.css con una parte común al principio (colores azul y amarillo en variables, header, nav, main, footer, botones y tarjetas) y después una sección para cada uno.

En móvil y pantallas más pequeñas se adapta con media queries.

## Autores
- Pablo: estructura base, CSS común, pais.html, js/pais.js y su parte de css/estilos.css.
- Miguel: destinos.html, js/destinos.js y su parte de css/estilos.css.
- Gonzalo: index.html, presupuesto.html, js/presupuesto.js y su parte de css/estilos.css.