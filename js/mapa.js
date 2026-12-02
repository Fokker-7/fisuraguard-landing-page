document.addEventListener("DOMContentLoaded", () => {
    const estructuras = [
        {
            id: "104",
            nombre: "Edificio - Los Olivos",
            ubicacion: "Av. Alfredo Mendiola 3698 · Los Olivos",
            nivel: "critico",
            etiqueta: "Riesgo Crítico",
            puntaje: "92/100",
            fecha: "10/10/2026",
            descripcion: "Fisura diagonal crítica detectada en muro portante. Requiere intervención inmediata.",
            lat: -11.9918,
            lng: -77.0628
        },
        {
            id: "103",
            nombre: "Puente Primavera",
            ubicacion: "Panamericana Sur con Av. Primavera · Surco",
            nivel: "critico",
            etiqueta: "Riesgo Crítico",
            puntaje: "88/100",
            fecha: "08/10/2026",
            descripcion: "Grieta longitudinal en viga de apoyo con desprendimiento superficial de concreto.",
            lat: -12.1103,
            lng: -76.9776
        },
        {
            id: "102",
            nombre: "Pista Nueva - Tramo B",
            ubicacion: "Av. Salvador Allende · San Juan de Miraflores",
            nivel: "moderado",
            etiqueta: "Riesgo Moderado",
            puntaje: "62/100",
            fecha: "05/10/2026",
            descripcion: "Fisuración leve por retracción térmica. Programar monitoreo quincenal.",
            lat: -12.1582,
            lng: -76.9688
        },
        {
            id: "101",
            nombre: "Puente Santa Anita",
            ubicacion: "Carretera Central con Evitamiento · Santa Anita",
            nivel: "estable",
            etiqueta: "Estable",
            puntaje: "18/100",
            fecha: "01/10/2026",
            descripcion: "Estructura sin patologías activas tras refuerzo estructural.",
            lat: -12.0548,
            lng: -76.9735
        }
    ];

    // Inicializar mapa centrado en Lima Metropolitana
    const mapa = L.map("mapa-leaflet").setView([-12.065, -77.015], 12);

    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Tiles &copy; Esri",
        maxZoom: 19
    }).addTo(mapa);

    const capaMarcadores = L.layerGroup().addTo(mapa);
    const chips = document.querySelectorAll(".chip-mapa");
    let filtroActual = "todos";
    let seleccionadaId = "104";

    function actualizarTarjeta(item) {
        seleccionadaId = item.id;
        const badge = document.getElementById("pin-badge");
        badge.textContent = item.etiqueta;
        badge.className = `etiqueta-riesgo ${item.nivel}`;

        document.getElementById("pin-puntaje").textContent = item.puntaje;
        document.getElementById("pin-titulo").textContent = item.nombre;
        document.getElementById("pin-ubicacion").textContent = item.ubicacion;
        document.getElementById("pin-descripcion").textContent = item.descripcion;
        document.getElementById("pin-fecha").textContent = `Última rev: ${item.fecha}`;
        document.getElementById("pin-enlace").textContent = `Ver inspección #${item.id}`;
    }

    function renderizarPines() {
        capaMarcadores.clearLayers();
        const filtradas = filtroActual === "todos"
            ? estructuras
            : estructuras.filter(e => e.nivel === filtroActual);

        filtradas.forEach((item) => {
            const icono = L.divIcon({
                className: "contenedor-pin-leaflet",
                iconSize: [26, 26],
                iconAnchor: [13, 26],
                html: `
                    <div class="marcador-leaflet-custom ${item.id === seleccionadaId ? "seleccionado" : ""}">
                    <span class="pin-etiqueta">${item.nombre}</span>
                    <span class="pin-circulo ${item.nivel}"></span>
                    </div>
                `
            });

            const marcador = L.marker([item.lat, item.lng], { icon: icono }).addTo(capaMarcadores);

            marcador.on("click", () => {
                actualizarTarjeta(item);
                renderizarPines();
                mapa.flyTo([item.lat, item.lng], 16, { duration: 0.8 });
            });
        });
    }

    chips.forEach((chip) => {
        chip.addEventListener("click", () => {
            chips.forEach(c => c.classList.remove("activo"));
            chip.classList.add("activo");
            filtroActual = chip.dataset.nivel;

            const primeraVisible = filtroActual === "todos"
                ? estructuras[0]
                : estructuras.find(e => e.nivel === filtroActual);

            if (primeraVisible) actualizarTarjeta(primeraVisible);
            renderizarPines();
        });
    });

    renderizarPines();
    setTimeout(() => mapa.invalidateSize(), 200);
});