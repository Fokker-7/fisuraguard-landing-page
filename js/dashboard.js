document.addEventListener('DOMContentLoaded', () => {
  // Datos simples de ejemplo solo para esta pantalla 
  const inspecciones = [
    { id: 104, proyecto: 'Torre Norte', estructura: 'Torre Norte - Bloque A', titulo: 'Fisura crítica detectada en la torre norte', severidad: 'critico', fecha: '2026-03' },
    { id: 103, proyecto: 'Puente Este', estructura: 'Puente Peatonal Este', titulo: 'Fisura moderada en el puente este', severidad: 'moderado', fecha: '2026-03' },
    { id: 102, proyecto: 'Torre Norte', estructura: 'Sótano 1', titulo: 'Inspección completada en el edificio', severidad: 'leve', fecha: '2026-02' },
    { id: 101, proyecto: 'Puente Este', estructura: 'Muro Contención Norte', titulo: 'Fisura crítica en muro de contención', severidad: 'critico', fecha: '2026-02' },
    { id: 100, proyecto: 'Vía Sur', estructura: 'Tramo Km 12', titulo: 'Fisura leve en calzada sur', severidad: 'moderado', fecha: '2026-01' }
  ];

  // Usuario en barra lateral + menú móvil + cerrar sesión
  const barraLateral = document.getElementById('barra-lateral');
  const botonMenuMovil = document.getElementById('boton-menu-movil');
  const botonCerrarSesion = document.getElementById('boton-cerrar-sesion');
  const usuario = JSON.parse(sessionStorage.getItem('usuarioActivo') || 'null') || { nombres: 'Angelo', rol: 'supervisor' };

  if (botonCerrarSesion) {
    botonCerrarSesion.querySelector('strong').textContent = usuario.nombres;
    botonCerrarSesion.querySelector('span').textContent =
      usuario.rol === 'supervisor' ? 'Ing. supervisor' : usuario.rol === 'inspector' ? 'Ing. inspector' : 'Brigadista';
    botonCerrarSesion.addEventListener('click', () => {
      sessionStorage.removeItem('usuarioActivo');
      window.location.href = 'inicioSesion.html';
    });
  }

  if (botonMenuMovil && barraLateral) {
    botonMenuMovil.addEventListener('click', (e) => {
      e.stopPropagation();
      barraLateral.classList.toggle('abierto');
    });
    document.addEventListener('click', (e) => {
      if (!barraLateral.contains(e.target)) barraLateral.classList.remove('abierto');
    });
  }

  // Botones simples de alto contraste (HU-47) y guía (HU-48)
  const accionesTop = document.querySelector('.acciones-barra-superior');
  if (accionesTop) {
    const btnContraste = document.createElement('button');
    btnContraste.type = 'button';
    btnContraste.className = 'boton-util-top';
    btnContraste.textContent = '◐ Contraste';
    btnContraste.addEventListener('click', () => {
      document.body.classList.toggle('alto-contraste');
      btnContraste.classList.toggle('activo');
    });

    const btnGuia = document.createElement('button');
    btnGuia.type = 'button';
    btnGuia.className = 'boton-util-top';
    btnGuia.textContent = '? Guía';
    btnGuia.addEventListener('click', () => {
      alert('Guía rápida FisuraGuard:\n1. Crea tu proyecto en Proyectos.\n2. Revisa alertas o sube una nueva inspección en Dashboard.\n3. Filtra, exporta o genera informes en Reportes.\n4. Abre una inspección para ver el detalle y descargar PDF.');
    });

    accionesTop.prepend(btnGuia);
    accionesTop.prepend(btnContraste);
  }

  // cuando se sube una inpeccion desde el boton de nueva inspeccion se suma 1 a  las inspecciones
  window.alSubirInspeccion = ({ proyecto, nombre }) => {
    const nuevoId = Math.max(...inspecciones.map((i) => i.id)) + 1;
    inspecciones.unshift({
      id: nuevoId,
      proyecto,
      estructura: proyecto,
      titulo: `Nueva evidencia subida (${nombre})`,
      severidad: 'moderado',
      fecha: '2026-03'
    });
    renderizar();
  };

  // Filtros del dashboard
  const filtroProyecto = document.getElementById('filtro-proyecto-panel');
  const filtroPeriodo = document.getElementById('filtro-periodo-panel');

  const proyectosUnicos = [...new Set(inspecciones.map((i) => i.proyecto))];
  filtroProyecto.innerHTML =
    '<option value="todos">Todos los proyectos</option>' +
    proyectosUnicos.map((p) => `<option value="${p}">${p}</option>`).join('');

  function renderizar() {
    const prj = filtroProyecto.value;
    const per = filtroPeriodo.value;
    const lista = inspecciones.filter((i) => {
      if (prj !== 'todos' && i.proyecto !== prj) return false;
      if (per !== 'todos' && i.fecha !== per) return false;
      return true;
    });

    document.getElementById('aviso-sin-datos-panel').classList.toggle('oculto', lista.length > 0);

    const criticos = lista.filter((i) => i.severidad === 'critico').length;
    const moderados = lista.filter((i) => i.severidad === 'moderado').length;
    const leves = lista.filter((i) => i.severidad === 'leve').length;

    document.getElementById('total-inspecciones').textContent = lista.length;
    document.getElementById('total-peligro').textContent = criticos;
    document.getElementById('barra-total').style.width = `${Math.min(100, lista.length * 18)}%`;
    document.getElementById('barra-peligro').style.width = `${Math.min(100, criticos * 35)}%`;
    document.getElementById('resumen-semaforo-texto').textContent =
      `Leve: ${leves} · Moderado: ${moderados} · Crítico: ${criticos}`;

    // Gráfico de 3 meses
    const meses = [
      { clave: '2026-01', nombre: 'enero' },
      { clave: '2026-02', nombre: 'febrero' },
      { clave: '2026-03', nombre: 'marzo' }
    ];
    document.getElementById('grafico-meses').innerHTML = meses
      .map((m) => {
        const dm = lista.filter((i) => i.fecha === m.clave);
        const hv = dm.filter((i) => i.severidad === 'leve').length * 30 || 6;
        const ha = dm.filter((i) => i.severidad === 'moderado').length * 30 || 6;
        const hr = dm.filter((i) => i.severidad === 'critico').length * 30 || 6;
        return `
          <div class="grupo-grafico">
            <div class="barras">
              <span class="barra barra-verde" style="height:${hv}px;"></span>
              <span class="barra barra-amarilla" style="height:${ha}px;"></span>
              <span class="barra barra-roja" style="height:${hr}px;"></span>
            </div>
            <span class="etiqueta-mes">${m.nombre}</span>
          </div>
        `;
      })
      .join('');

    // Últimas alertas
    const listaAlertas = document.getElementById('lista-alertas-panel');
    listaAlertas.innerHTML =
      lista.length === 0
        ? '<li class="elemento-alerta"><span>Sin alertas en este filtro.</span></li>'
        : lista
            .slice(0, 4)
            .map((i) => {
              const v = i.severidad === 'critico' ? 'vineta-roja' : i.severidad === 'moderado' ? 'vineta-naranja' : 'vineta-verde';
              return `
                <li class="elemento-alerta alerta-clicable" onclick="window.location.href='inspeccion.html'">
                  <span class="vineta ${v}"></span>
                  <span>${i.titulo}</span>
                </li>
              `;
            })
            .join('');
  }

  filtroProyecto.addEventListener('change', renderizar);
  filtroPeriodo.addEventListener('change', renderizar);

  renderizar();
});
