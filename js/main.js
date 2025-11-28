'use strict';

const pagina = window.location.pathname;

/*----- GESTION DE LISTAS:
------- FAVORITOS
------- LISTA DE DESEOS
------- LIBROS LEIDOS -----*/ 

// Array de favoritos, lista de deseos y libros leidos
var favoritos = JSON.parse(sessionStorage.getItem("favoritos")) || [];
var listaDeseos = JSON.parse(sessionStorage.getItem("deseos")) || [];
var leidos = JSON.parse(sessionStorage.getItem("leidos")) || [];

function buscarLibroAsociado(iconoSeleccionado) {
    const libroDiv = $(iconoSeleccionado).closest(".vistaLibro");
    let cover;

    if (libroDiv.length > 0) {
        // index.html
        cover = libroDiv.find(".cover");
        return cover.attr("id");
    } else {
        // libro.html
        const datosLibro = JSON.parse(localStorage.getItem("LibroSeleccionado"));
        return datosLibro.id;
    }
}

// Agregar el ID de un libro a alguna de los arrays
function agregarLista(libroId, listaSeleccionada) {
    const index = listaSeleccionada.indexOf(libroId);
    if (index === -1) {
        listaSeleccionada.push(libroId);
    } else {
        listaSeleccionada.splice(index, 1);
    }
}

$(document).on("click", ".material-symbols-outlined", function() {
    $(this).toggleClass("filled");

    const iconoSeleccionado = $(this).text().trim();
    const libroId = buscarLibroAsociado(this);

        
    // FAVORITOS
    if (iconoSeleccionado === "favorite") {
        agregarLista(libroId, favoritos);
        sessionStorage.setItem("favoritos", JSON.stringify(favoritos));
        console.log("Favoritos:", favoritos);
    }

    // QUIERO LEER
    if (iconoSeleccionado === "bookmark_add") {
        agregarLista(libroId, listaDeseos);
        sessionStorage.setItem("deseos", JSON.stringify(listaDeseos));
        console.log("Lista de deseos:", listaDeseos);
    }

    // LIBROS LEIDOS
    if (iconoSeleccionado === "book_2") {
        agregarLista(libroId, leidos)
        sessionStorage.setItem("leidos", JSON.stringify(leidos));
        console.log("Lista de libros leidos:", leidos);
    }
});

/*----- GUARDAR DATOS DE PORTADAS -----*/
$(document).on("click", ".cover", function() {
    const datosLibro = {
        id: $(this).attr("id"),
        titulo: $(this).data("titulo"),
        autor: $(this).data("autor"),
        portada: $(this).attr("src"),
        anio: $(this).data("anio"),
        ediciones: $(this).data("ediciones")
    };
    localStorage.setItem("LibroSeleccionado", JSON.stringify(datosLibro));
});

/*----- INTERFAZ RESUMEN -----*/
if (pagina.endsWith("index.html") || pagina.endsWith("/")) {

    var grupoLibros = $("#contenedorLibros");

    // MOSTRAR libros
    function mostrarLibros(lista) {
        grupoLibros.empty();

        lista.forEach(element => {
            // Datos de libro y autor
            var libro = $("<div class='vistaLibro'></div>");
            var autor = element.authors?.[0]?.name || "Autor desconocido";
            
            // Obtener la imagen
            var portadaUrl;
            if (element.cover_id) {
                portadaUrl = "https://covers.openlibrary.org/b/id/" + element.cover_id + "-M.jpg";
            } else {
                portadaUrl = "./img/nodisponible.png";
            }
            
            // Guardar datos e imagen como atributos
            var img = $("<img>")
            .addClass("cover")
            .attr("id", element.key)
            .attr("src", portadaUrl)
            .attr("data-titulo", element.title)
            .attr("data-autor", autor)
            .attr("data-anio", element.first_publish_year || "N/A")
            .attr("data-ediciones", element.edition_count || 0);
            
            // Mostrar datos
            libro.append("<h3>" + autor + "</h3>");
            libro.append($("<a href='libro.html'></a>").append(img));
            libro.append("<h4>Título: " + element.title + "</h4>");
            libro.append("<h4>Año de publicación: " + (element.first_publish_year || "N/A") + "</h4>");
            libro.append("<h4>Editado " + element.edition_count + " veces </h4>");
            libro.append("<div class='botones'><span class='material-symbols-outlined'>book_2</span><span class='material-symbols-outlined'>bookmark_add</span><span class='material-symbols-outlined'>favorite</span></div>");
            grupoLibros.append(libro);
        });

        // Sincronizar favoritos 
        const favoritos = JSON.parse(sessionStorage.getItem("favoritos")) || [];
        favoritos.forEach(id => {
            const libroDiv = $(".cover[id='" + id + "']").closest(".vistaLibro");
            libroDiv.find(".material-symbols-outlined:contains('favorite')").addClass("filled");
        });

        // Sincronizar lista de deseos
        const deseos = JSON.parse(sessionStorage.getItem("deseos")) || [];
        deseos.forEach(id => {
            const libroDiv = $(".cover[id='" + id + "']").closest(".vistaLibro");
            libroDiv.find(".material-symbols-outlined:contains('bookmark_add')").addClass("filled");
        });

        // Sincronizar leídos
        const leidos = JSON.parse(sessionStorage.getItem("leidos")) || [];
        leidos.forEach(id => {
            const libroDiv = $(".cover[id='" + id + "']").closest(".vistaLibro");
            libroDiv.find(".material-symbols-outlined:contains('book_2')").addClass("filled");
        });
    }

    // CARGAR y ordenar por el más reciente
    $.get("https://openlibrary.org/subjects/science_fiction.json?details=true&sort=new", { limit: 36 }, function(response) {
        mostrarLibros(response.works);
    });

    // BOTON para ordenar por antiguedad
    const toggleAntiguedad = document.getElementById("botonOrdenacionAntiguedad");
    toggleAntiguedad.addEventListener("change", function() {
        if(this.checked) {
            toggleEdiciones.checked = false;
        }
        const criterio = this.checked ? "old" : "new";
        $.get("https://openlibrary.org/subjects/science_fiction.json?details=true&sort=" + criterio, { limit: 100 }, function(response) {
            mostrarLibros(response.works);
        });
    });

    // BOTON para ordenar por Ediciones
    const toggleEdiciones = document.getElementById("botonOrdenacionEdiciones");
    toggleEdiciones?.addEventListener("change", function() {
        if(this.checked) {
            toggleAntiguedad.checked = false;
        }
        const criterio = this.checked ? "editions" : "new";
        $.get("https://openlibrary.org/subjects/science_fiction.json?details=true&sort=" + criterio, { limit: 100 }, function(response) {
            mostrarLibros(response.works);
        });
    });
}

/*----- INTERFAZ DE DATOS INDIVIDUALES -----*/
else if (pagina.endsWith("libro.html")) {
    const datosLibro = JSON.parse(localStorage.getItem("LibroSeleccionado"));

    if (datosLibro) {
        $(".cover").attr("src", datosLibro.portada);

        var infoLibro = $("#informacion");
        infoLibro.append("<h1>" + datosLibro.titulo + "</h1>");
        infoLibro.append("<h2>" + datosLibro.autor + "</h2>");
        infoLibro.append("<h3>Año de publicación: " + datosLibro.anio + "</h3>");
        infoLibro.append("<h3>Editado " + datosLibro.ediciones + " veces</h3>");

        // Verificar si esta en favoritos
        const favoritos = JSON.parse(sessionStorage.getItem("favoritos")) || [];
        if (favoritos.includes(datosLibro.id)) {
            $("#iconos .material-symbols-outlined:contains('favorite')").addClass("filled");
        }

        // Verificar si esta en Lista de deseos
        const deseos = JSON.parse(sessionStorage.getItem("deseos")) || [];
        if (deseos.includes(datosLibro.id)) {
            $("#iconos .material-symbols-outlined:contains('bookmark_add')").addClass("filled");
        }

        // Verificar si ha sido leido
        const leidos = JSON.parse(sessionStorage.getItem("leidos")) || [];
        if (leidos.includes(datosLibro.id)) {
            $("#iconos .material-symbols-outlined:contains('book_2')").addClass("filled");
        }



        // Descripción del libro + otros títulos del mismo autor
        $.get("https://openlibrary.org" + datosLibro.id + ".json", function(response) {
            // Descripción
            let descripcion = "";
            if (typeof response.description === "string") {
                descripcion = response.description;
            } else if (response.description && response.description.value) {
                descripcion = response.description.value;
            } else {
                descripcion = "Sin descripción disponible.";
            }
            
            infoLibro.append("<h3>Descripción:</h3><p>" + descripcion + "</p>");

            // Autor
            const firstAuthorKey = response.authors?.[0]?.author?.key;
            if (!firstAuthorKey) {
                $("#otrosTitulos").append("<p>No se encontraron autores para esta obra.</p>");
                return;
            }

            // Otros títulos del mismo autor (hasta 5)
            $.get("https://openlibrary.org" + firstAuthorKey + "/works.json?limit=5", function(respAutor) {
                console.log(respAutor);
                
                const contenedorCarrusel = $("#otrosTitulos .carrusel");
                contenedorCarrusel.empty(); // limpia por si hay algo

                const obras = respAutor.entries || respAutor.works || [];

                obras.forEach(work => {
                    const workUrl = "libro.html?id=" + encodeURIComponent(work.key);

                // Obtener imagen de cada obra
                $.get("https://openlibrary.org" + work.key + "/editions.json?limit=1", function(response) {
                    const edicion = response.entries?.[0];
                    let portadaUrl = "./img/nodisponible.png";
                    if (edicion?.covers && edicion.covers.length > 0) {
                        portadaUrl = "https://covers.openlibrary.org/b/id/" + edicion.covers[0] + "-M.jpg";
                    }

                    // Crear tarjeta con imagen y título
                    const tarjeta = $(`<div class="tarjeta"><img src="${portadaUrl}" alt="${work.title}" class="cover-mini"><p>${work.title}</p></div>`);

                    contenedorCarrusel.append(tarjeta);
                });
            });


        });

    });
}};
