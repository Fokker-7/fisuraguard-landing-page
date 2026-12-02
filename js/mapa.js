document.addEventListener("DOMContentLoaded", () => {
    const estructuras = [
        {
            id: "104",
            nombre: "Edificio - Los Olivos",
            ubicacion: "Av. Alfredo Mendiola · Departamento Familiar",
            nivel: "critico",
            etiqueta: "Riesgo Crítico",
            puntaje: "92/100",
            fecha: "10/10/2026",
            descripcion: "Fisura diagonal crítica detectada en muro portante. Requiere intervención inmediata.",
            lat: -11.9915,
            lng: -77.0631
        },
        {
            id: "103",
            nombre: "Puente Primavera",
            ubicacion: "Santiago de Surco · Estribo Norte",
            nivel: "critico",
            etiqueta: "Riesgo Crítico",
            puntaje: "88/100",
            fecha: "08/10/2026",
            descripcion: "Grieta longitudinal en viga de apoyo con desprendimiento superficial de concreto.",
            lat: -12.1105,
            lng: -76.9792
        },
        {
            id: "102",
            nombre: "Pista Nueva - Tramo B",
            ubicacion: "Av. Salvador Allende · Muro de Contención",
            nivel: "moderado",
            etiqueta: "Riesgo Moderado",
            puntaje: "62/100",
            fecha: "05/10/2026",
            descripcion: "Fisuración leve por retracción térmica. Programar monitoreo quincenal.",
            lat: -12.1568,
            lng: -76.9685
        },
        {
            id: "101",
            nombre: "Puente Santa Anita",
            ubicacion: "Av. Nicolás Ayllón · Pilar Central",
            nivel: "estable",
            etiqueta: "Estable",
            puntaje: "18/100",
            fecha: "01/10/2026",
            descripcion: "Estructura sin patologías activas tras refuerzo estructural.",
            lat: -12.0432,
            lng: -76.9718
        }
    ];

    // Inicializar mapa centrado en Lima Metropolitana
    const mapa = L.map("mapa-leaflet").setView([-12.065, -77.015], 12);

    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Tiles &copy; Esri &mdash; OpenStreetMap contributors",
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