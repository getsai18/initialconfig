import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowLeft, ClipboardList, AlertTriangle, ChevronDown, ChevronRight, ChevronLeft, Check, Clock, ShieldCheck, RefreshCw, Calendar, Shirt, FileText, Lock, Eye, Send, Package, CheckCircle2 } from 'lucide-react';
import { Sidebar } from '@/layouts/Sidebar';
import LogoutModal from '@/kernel/components/LogoutModal';
import { CollapsibleSection } from './components/CollapsibleSection';
import { Lightbox } from './components/Lightbox';
import { IncidentModal } from './components/IncidentModal';
import { EntregaModal } from './components/EntregaModal';
import { FinalizacionModal } from './components/FinalizacionModal';
import EmpleadoService from './services/EmpleadoService';
import { getAreasAsignadas, formatAreasLabel } from '@/modules/auth/preConfig/utils/incidencias';

// =======================================================
// HELPERS LOCALES DE PROGRESO Y RECONCILIACIÓN
// =======================================================

function normalizarOrden(orden) {
  if (Array.isArray(orden.actividades) && orden.actividades.length > 0) return orden;
  if (orden.config?.areas?.length) {
    const actividades = orden.config.areas.flatMap((a) =>
      (a.actividades || []).map((act) => ({
        area: a.area || a.nombre || '',
        nombre: act.actividad || act.nombre || '',
        tipo: (act.tags || []).map((t) => t.opcion).join(', '),
        completada: false,
      }))
    );
    return { ...orden, actividades };
  }
  return { ...orden, actividades: [] };
}

function normalizarPedidos(raw) {
  return raw.map((p) => ({
    ...p,
    ordenes: (p.ordenes || []).map(normalizarOrden),
  }));
}

function getAreaInitials(name) {
  const words = name.split(' ').filter((w) => w.length > 2);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function calcDays(entrega) {
  if (!entrega) return 999;
  return Math.ceil((new Date(entrega).getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000);
}

function incidenciaAsignadaAArea(inc, area) {
  if (!inc) return false;
  const areas = getAreasAsignadas(inc);
  return areas.includes(area) || inc.areaAsignada === area;
}

async function resetActividadesCascada(incident) {
  console.log('resetActividadesCascada llamado para incidencia:', incident);
  // Simulación de reseteo en cascada
}

function esAreaConfirmada(orden, areaName, entregas = [], finalizaciones = []) {
  if (!orden) return false;
  
  const tieneEntrega = entregas.some(
    (e) => e.ordenId === orden.id && e.areaOrigen === areaName
  );
  if (tieneEntrega) return true;

  const areaSeq = orden.areaSequence || [];
  const finalSeq = areaSeq.length > 0 ? areaSeq : [...new Set((orden.actividades || []).map((a) => a.area))];
  const myAreaIdx = finalSeq.indexOf(areaName);
  
  if (myAreaIdx !== -1 && myAreaIdx === finalSeq.length - 1) {
    return finalizaciones.some((f) => f.ordenId === orden.id);
  }

  return false;
}

function esOrdenConfirmada(orden, entregas = [], finalizaciones = []) {
  if (!orden) return false;
  const areasInvolucradas = [...new Set((orden.actividades || []).map((a) => a.area))];
  return areasInvolucradas.every((areaName) =>
    esAreaConfirmada(orden, areaName, entregas, finalizaciones)
  );
}

function calcularPctMostrado(done, total, isConfirmado) {
  if (total === 0) return 0;
  const pctReal = Math.round((done / total) * 100);
  if (pctReal === 100 && !isConfirmado) {
    return 99;
  }
  return pctReal;
}

// =======================================================
// DATOS DE RESPALDO (FALLBACK MOCK DATA)
// =======================================================

const DEFAULT_PEDIDOS = [
  {
    id: 'PED-001', equipo: 'Tigres FC', disciplina: 'Fútbol', entrega: '2026-06-11', prioridad: true, progreso: 65, ordenes: [
      {
        id: 'ORD-001A', nombre: 'Uniforme local', prendas: ['Jersey x11', 'Short x11', 'Medias x11'],
        clothes: [
          { id: 'c1', name: 'Jersey', conf: { type: 'Masculino', size: 'M', tot: 11 } },
          { id: 'c2', name: 'Short', conf: { type: 'Masculino', size: 'M', tot: 11 } },
          { id: 'c3', name: 'Medias', conf: { type: 'Masculino', size: 'M', tot: 11 } }
        ],
        adjuntos: [
          { id: 'a1', nombre: 'diseno_frente.png', type: 'image/png', dataUrl: 'https://picsum.photos/800/600?random=1' },
          { id: 'a2', nombre: 'medidas_shorts.jpg', type: 'image/jpeg', dataUrl: 'https://picsum.photos/800/600?random=2' },
          { id: 'a3', nombre: 'especificaciones_tecnicas.pdf', type: 'application/pdf', dataUrl: 'https://pdfobject.com/pdf/sample.pdf' }
        ],
        areaSequence: ['Sublimación', 'Costura'],
        estado: 'En progreso', actividades: [
          { area: 'Sublimación', nombre: 'Impresión de escudos', tipo: 'Tipo: Sublimación', completada: true },
          { area: 'Sublimación', nombre: 'Impresión de números', tipo: 'Tipo: 3D', completada: false },
          { area: 'Costura', nombre: 'Ensamble de piezas', tipo: '', completada: false }
        ]
      },
      {
        id: 'ORD-001B', nombre: 'Uniforme visita', prendas: ['Jersey x11', 'Short x11'],
        clothes: [
          { id: 'c4', name: 'Jersey', conf: { type: 'Masculino', size: 'M', tot: 11 } },
          { id: 'c5', name: 'Short', conf: { type: 'Masculino', size: 'M', tot: 11 } }
        ],
        adjuntos: [
          { id: 'a4', nombre: 'logo_visita.png', type: 'image/png', dataUrl: 'https://picsum.photos/800/600?random=3' }
        ],
        areaSequence: ['DTF', 'Costura'],
        estado: 'En progreso', actividades: [
          { area: 'DTF', nombre: 'Estampado DTF', tipo: 'Tipo: DTF', completada: false },
          { area: 'Costura', nombre: 'Ensamble de piezas', tipo: '', completada: false }
        ]
      }
    ]
  },
  {
    id: 'PED-002', equipo: 'Águilas Basketball', disciplina: 'Basketball', entrega: '2026-06-18', prioridad: false, progreso: 30, ordenes: [
      {
        id: 'ORD-002A', nombre: 'Jersey local', prendas: ['Jersey x12', 'Short x12'],
        clothes: [
          { id: 'c6', name: 'Jersey', conf: { type: 'Masculino', size: 'L', tot: 12 } },
          { id: 'c7', name: 'Short', conf: { type: 'Masculino', size: 'L', tot: 12 } }
        ],
        adjuntos: [],
        areaSequence: ['Sublimación', 'Costura'],
        estado: 'En progreso', actividades: [
          { area: 'Sublimación', nombre: 'Impresión de escudos', tipo: 'Tipo: Sublimación', completada: false },
          { area: 'Costura', nombre: 'Ensamble de piezas', tipo: '', completada: false }
        ]
      }
    ]
  }
];

const DEFAULT_INCIDENCIAS = [
  { id: 'INC-001', pedido: 'PED-001', equipo: 'Tigres FC', orden: 'ORD-001A', areaReporta: 'Sublimación', areaAsignada: 'Costura', desc: 'Talla incorrecta en jersey #7', acciones: 'Rehacer pieza con medidas correctas', severidad: 'Alta', fecha: '2026-06-07', resuelta: false, tipo: 'enviadas' },
  { id: 'INC-002', pedido: 'PED-002', equipo: 'Águilas Basketball', orden: 'ORD-002A', areaReporta: 'Costura', areaAsignada: 'Sublimación', desc: 'Color desvanecido en escudo lateral', acciones: 'Reimpresión con calibración de tinta', severidad: 'Media', fecha: '2026-06-08', resuelta: false, tipo: 'recibidas' }
];

const SEV_BADGE = { Alta: 'bg-red-100 text-red-800 border border-red-200', Media: 'bg-amber-100 text-amber-800 border border-amber-200', Baja: 'bg-slate-100 text-slate-800 border border-slate-200' };

const AREA_COLOR_MAP = {
  'Corte': '#eab308', 'Costura': '#10b981', 'Sublimación': '#ec4899',
  'Control de Calidad': '#6b7280', 'Empaque y Envío': '#3b82f6', 'Bordado': '#8b5cf6',
  'DTF': '#c084fc', 'Escudos': '#3ecf8e', 'Íconos / Parches': '#f5a623',
  'Números': '#ff5c5c', 'Personalización': '#06b6d4',
};

// =======================================================
// COMPONENTE PRINCIPAL
// =======================================================

export default function CPManagerEmployee({ area = 'Sublimación', onLogout }) {
  // ── A) ESTADOS Y CONTEXTOS ───────────────────────────
  const [currentView, setCurrentView] = useState('pedidos');
  const [currentPedido, setCurrentPedido] = useState(null);
  const [currentOrden, setCurrentOrden] = useState(null);
  const [incFilter, setIncFilter] = useState('enviadas');
  const [open, setOpen] = useState(false); // Desplegable de prendas

  const [pedidos, setPedidos] = useState(DEFAULT_PEDIDOS);
  const [incidencias, setIncidencias] = useState(DEFAULT_INCIDENCIAS);
  const [entregas, setEntregas] = useState([]);
  const [finalizaciones, setFinalizaciones] = useState([]);
  const [areasCatalog, setAreasCatalog] = useState([]);

  // Modales & Overlays
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEntregaModalOpen, setIsEntregaModalOpen] = useState(false);
  const [isFinalizacionModalOpen, setIsFinalizacionModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [showAllAdjuntos, setShowAllAdjuntos] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [toast, setToast] = useState({ visible: false, msg: '', color: '', bg: '' });

  const [actividadAreaFilter, setActividadAreaFilter] = useState(area);

  // ── B) REFS ──────────────────────────────────────────
  const loadedRef = useRef(false);

  // Mapeo dinámico de colores por área
  const effectiveColorMap = {
    ...AREA_COLOR_MAP,
    ...Object.fromEntries(areasCatalog.filter((a) => a.color).map((a) => [a.nombre, a.color])),
  };
  const areaColor = effectiveColorMap[area] || '#185FA5';
  const areaInitials = getAreaInitials(area);

  // ── C) EFECTOS ───────────────────────────────────────
  
  // Carga inicial y polling de sincronización
  useEffect(() => {
    fetchData();

    const interval = setInterval(() => {
      fetchData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Sincronización con localStorage (como respaldo de resiliencia local)
  useEffect(() => {
    if (loadedRef.current) {
      try {
        localStorage.setItem('cp_v5_pedidos', JSON.stringify(pedidos));
      } catch (e) {
        console.warn(e);
      }
    }
  }, [pedidos]);

  useEffect(() => {
    if (loadedRef.current) {
      try {
        localStorage.setItem('cp_v5_incidencias', JSON.stringify(incidencias));
      } catch (e) {
        console.warn(e);
      }
    }
  }, [incidencias]);

  useEffect(() => {
    if (loadedRef.current) {
      try {
        localStorage.setItem('cp_v5_entregas', JSON.stringify(entregas));
      } catch (e) {
        console.warn(e);
      }
    }
  }, [entregas]);

  useEffect(() => {
    if (loadedRef.current) {
      try {
        localStorage.setItem('cp_v5_finalizaciones', JSON.stringify(finalizaciones));
      } catch (e) {
        console.warn(e);
      }
    }
  }, [finalizaciones]);

  // Actualizar filtros al cambiar de orden activa
  useEffect(() => {
    setActividadAreaFilter(area);
  }, [currentOrden, area]);

  // Mantener actualizado el pedido y orden activos
  useEffect(() => {
    if (currentPedido) {
      const pActualizado = pedidos.find((p) => p.id === currentPedido.id);
      if (!pActualizado) {
        setCurrentPedido(null);
        setCurrentOrden(null);
        setCurrentView('pedidos');
        return;
      }
      setCurrentPedido(pActualizado);
      if (currentOrden) {
        const oActualizada = pActualizado.ordenes.find((o) => o.id === currentOrden.id);
        setCurrentOrden(oActualizada ?? null);
      }
    }
  }, [pedidos]);

  // ── D) MANEJADORES DE EVENTOS Y ACCIONES (HANDLERS) ──
  
  const showToast = (msg, color, bg) => {
    setToast({ visible: true, msg, color, bg });
    setTimeout(() => setToast((prev) => ({ ...prev, visible: false })), 3000);
  };

  const fetchData = async () => {
    try {
      const dataPedidos = await EmpleadoService.getPedidos();
      setPedidos(normalizarPedidos(dataPedidos));

      const dataIncidencias = await EmpleadoService.getIncidencias();
      setIncidencias(dataIncidencias);

      const dataAreas = await EmpleadoService.getAreas();
      if (dataAreas && dataAreas.length > 0) setAreasCatalog(dataAreas);

      const dataEntregas = await EmpleadoService.getEntregas();
      setEntregas(dataEntregas);

      const dataFinalizaciones = await EmpleadoService.getFinalizaciones();
      setFinalizaciones(dataFinalizaciones);

      loadedRef.current = true;
    } catch (error) {
      console.error('Error fetching data from API:', error);
      showToast('Error al conectar con la API. Usando datos de respaldo.', '#CC2431', '#FFEBEB');
      
      try {
        const savedPedidos = localStorage.getItem('cp_v5_pedidos');
        const savedIncidencias = localStorage.getItem('cp_v5_incidencias');
        const savedAreas = localStorage.getItem('cp_areas');
        const savedEntregas = localStorage.getItem('cp_v5_entregas');
        const savedFinalizaciones = localStorage.getItem('cp_v5_finalizaciones');

        if (savedPedidos) setPedidos(normalizarPedidos(JSON.parse(savedPedidos)));
        if (savedIncidencias) setIncidencias(JSON.parse(savedIncidencias));
        if (savedAreas) setAreasCatalog(JSON.parse(savedAreas));
        if (savedEntregas) setEntregas(JSON.parse(savedEntregas));
        if (savedFinalizaciones) setFinalizaciones(JSON.parse(savedFinalizaciones));
      } catch (storageErr) {
        console.warn('Fallback storage error:', storageErr);
      }
      loadedRef.current = true;
    }
  };

  const handleOpenPedido = (pedidoId) => {
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;
    setCurrentPedido(pedido);
    const firstMyOrden = pedido.ordenes.find((o) => o.actividades?.some((a) => a.area === area));
    setCurrentOrden(firstMyOrden || pedido.ordenes[0] || null);
    setCurrentView('actividades');
  };

  const handleOpenOrdenPedido = (ordenId, pedidoId) => {
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;
    setCurrentPedido(pedido);
    const firstMyOrden = pedido.ordenes.find((o) => o.actividades?.some((a) => a.area === area));
    setCurrentOrden(firstMyOrden || pedido.ordenes[0] || null);
    setCurrentView('actividades');
    const orden = pedido.ordenes.find((o) => o.id === ordenId);
    if (!orden) return;
    setCurrentOrden(orden);
  };

  const toggleActividad = async (ordenId, actIdx) => {
    let updatedPedido = null;
    const nuevosPedidos = pedidos.map((p) => {
      if (p.id !== currentPedido.id) return p;
      const nuevasOrdenes = p.ordenes.map((o) => {
        if (o.id !== ordenId) return o;
        const nuevasActividades = o.actividades.map((a, idx) =>
          idx === actIdx ? { ...a, completada: !a.completada } : a
        );
        return { ...o, actividades: nuevasActividades };
      });
      updatedPedido = { ...p, ordenes: nuevasOrdenes };
      return updatedPedido;
    });

    if (!updatedPedido) return;

    setPedidos(nuevosPedidos);

    try {
      const data = await EmpleadoService.updatePedido(currentPedido.id, { ordenes: updatedPedido.ordenes });
      setPedidos((prev) => prev.map((p) => p.id === currentPedido.id ? normalizarOrden(data) : p));
    } catch (error) {
      console.error('Error al guardar cambio de actividad:', error);
      showToast('Error al guardar en el servidor. Intentando reconectar.', '#CC2431', '#FFEBEB');
    }
  };

  const handleResolverIncidencia = async (id) => {
    try {
      await EmpleadoService.resolverIncidencia(id);
      setIncidencias((prev) => prev.map((inc) => inc.id === id ? { ...inc, resuelta: true, estado: 'resuelta' } : inc));
      showToast(`Incidencia ${id} marcada como resuelta`, '#085041', '#E1F5EE');
    } catch (error) {
      console.error('Error al resolver incidencia:', error);
      showToast('Error al resolver en el servidor', '#CC2431', '#FFEBEB');
    }
  };

  const handleSubmitIncident = async (formData) => {
    const newInc = {
      id: `INC-00${incidencias.length + 1}`,
      pedido: currentPedido.id,
      equipo: currentPedido.equipo,
      orden: currentOrden.id,
      areaReporta: area,
      areasAsignadas: formData.areasAsignadas,
      areaAsignada: formData.areasAsignadas[0],
      personaValida: formData.personaValida,
      desc: formData.desc,
      acciones: formData.acciones,
      severidad: 'Media',
      fecha: new Date().toISOString().slice(0, 10),
      resuelta: false,
      estado: 'aceptada',
      tipo: 'enviadas',
    };

    try {
      const savedIncident = await EmpleadoService.reportarIncidencia(newInc);
      setIncidencias((prev) => [...prev, savedIncident]);
      setIsModalOpen(false);

      try {
        await resetActividadesCascada(savedIncident);
      } catch (e) {
        console.warn('resetActividadesCascada', e);
      }
      showToast(`Incidencia enviada a ${formatAreasLabel(formData.areasAsignadas)}`, '#085041', '#E1F5EE');
    } catch (error) {
      console.error('Error al enviar incidencia:', error);
      showToast('Error al enviar reporte al servidor', '#CC2431', '#FFEBEB');
    }
  };

  const handleSubmitEntrega = async (formData) => {
    const newEntrega = {
      id: `ENT-${Date.now()}`,
      ordenId: currentOrden.id,
      pedidoId: currentPedido.id,
      equipo: currentPedido.equipo,
      areaOrigen: area,
      areaDestino: formData.areaDestino,
      solicitante: formData.solicitante,
      validador: formData.validador,
      areaValidador: formData.areaDestino,
      fecha: new Date().toISOString().slice(0, 10),
      timestamp: Date.now(),
    };

    try {
      const savedEntrega = await EmpleadoService.registrarEntrega(newEntrega);
      setEntregas((prev) => [...prev, savedEntrega]);
      setIsEntregaModalOpen(false);
      showToast(`Material entregado a ${formData.areaDestino} con éxito`, '#085041', '#E1F5EE');
    } catch (error) {
      console.error('Error al registrar entrega:', error);
      showToast('Error al registrar entrega en el servidor', '#CC2431', '#FFEBEB');
    }
  };

  const handleSubmitFinalizacion = async (formData) => {
    const newFinalizacion = {
      id: `FIN-${Date.now()}`,
      ordenId: currentOrden.id,
      pedidoId: currentPedido.id,
      equipo: currentPedido.equipo,
      area: area,
      responsable: formData.responsable,
      observaciones: formData.observaciones,
      fecha: new Date().toISOString().slice(0, 10),
      timestamp: Date.now(),
    };

    try {
      const savedFinalizacion = await EmpleadoService.registrarFinalizacion(newFinalizacion);
      setFinalizaciones((prev) => [...prev, savedFinalizacion]);

      const nuevasOrdenes = currentPedido.ordenes.map((o) => {
        if (o.id !== currentOrden.id) return o;
        return { ...o, estado: 'Completado' };
      });
      const todasLasOrdenesCompletadas = nuevasOrdenes.length > 0 && nuevasOrdenes.every((o) => o.estado === 'Completado');

      const updatedPedido = await EmpleadoService.updatePedido(currentPedido.id, {
        ordenes: nuevasOrdenes,
        notificadoFin: todasLasOrdenesCompletadas ? true : currentPedido.notificadoFin
      });

      setPedidos((prevPedidos) => prevPedidos.map((p) => p.id === currentPedido.id ? updatedPedido : p));
      setIsFinalizacionModalOpen(false);
      showToast('Producción finalizada y notificada', '#085041', '#E1F5EE');
    } catch (error) {
      console.error('Error al finalizar producción:', error);
      showToast('Error al registrar finalización en el servidor', '#CC2431', '#FFEBEB');
    }
  };

  // ── E) RENDERS Y JSX ─────────────────────────────────

  const myPedidos = pedidos.filter((p) =>
    p.confirmado !== false &&
    p.ordenes?.some((o) => o.actividades?.some((a) => a.area === area))
  );

  const incidenciasPendientesTotales = incidencias.filter((i) =>
    incidenciaAsignadaAArea(i, area) && !i.resuelta && i.estado !== 'rechazada'
  ).length;

  const filteredIncidencias = incidencias.filter((i) =>
    incFilter === 'enviadas'
      ? i.areaReporta === area
      : incidenciaAsignadaAArea(i, area) && !i.resuelta && i.estado !== 'rechazada'
  );

  const areasInvolucradasEnOrden = currentOrden && Array.isArray(currentOrden.actividades)
    ? [...new Set(currentOrden.actividades.map((act) => act.area))]
    : [];

  const entregaAreaOptions = areasInvolucradasEnOrden.filter((nombreArea) =>
    nombreArea !== area &&
    nombreArea !== 'Gestión de Ordenes' &&
    nombreArea !== 'Atención a Clientes'
  );

  const areaOptions = (areasCatalog.length > 0
    ? areasCatalog.filter((a) => a.nombre !== area && a.nombre !== 'Gestión de Ordenes' && a.nombre !== 'Atención a Clientes')
    : ['Corte', 'Costura', 'Sublimación', 'DTF', 'Bordado', 'Control de Calidad', 'Empaque y Envío']
      .filter((n) => n !== area).map((n) => ({ nombre: n, id: n }))
  );

  // Render para el listado principal de pedidos asignados
  const renderPedidosView = () => (
    <div className={`flex flex-col h-full ${currentView === 'pedidos' ? '' : 'hidden'}`}>
      <div className="flex items-center justify-between p-5 bg-card border-b border-border">
        <h2 className="text-lg font-bold text-foreground">Mis pedidos asignados</h2>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
          <Clock className="w-3.5 h-3.5" />
          {myPedidos.length} activos
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {myPedidos.length === 0 ? (
          <div className="text-center text-muted-foreground py-20 bg-card border border-border rounded-2xl">
            <ClipboardList className="w-12 h-12 mx-auto mb-3 text-muted-foreground/60" />
            <p className="text-sm">Sin pedidos asignados para {area}</p>
          </div>
        ) : (
          myPedidos.map((p) => {
            const allAreaActs = p.ordenes.flatMap((o) => (o.actividades || []).filter((a) => a.area === area));
            const doneAreaActs = allAreaActs.filter((a) => a.completada).length;

            const areaTotalConfirmada = p.ordenes.every((o) => {
              const tieneArea = (o.actividades || []).some((a) => a.area === area);
              return !tieneArea || esAreaConfirmada(o, area, entregas, finalizaciones);
            });
            const areaProgress = calcularPctMostrado(doneAreaActs, allAreaActs.length, areaTotalConfirmada);

            const days = calcDays(p.entrega);
            const isDynPriority = p.prioridad || days <= 2;
            const isUrgent = days <= 2 && days > -999;

            const isFullyCompleted = p.ordenes.length > 0 && p.ordenes.every((o) => esOrdenConfirmada(o, entregas, finalizaciones));

            const totalOrdenes = p.ordenes.length;
            const totalKits = [...new Set(p.ordenes.filter((o) => o.kitId).map((o) => o.kitId))].length;

            return (
              <div
                key={p.id}
                onClick={() => handleOpenPedido(p.id)}
                className={`bg-card border rounded-xl p-5 hover:border-primary/50 hover:shadow-md transition-all cursor-pointer relative ${
                  isDynPriority ? 'border-l-4 border-l-destructive border-border' : 'border-border'
                }`}
              >
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-primary" />
                    {p.id} — {p.equipo}
                  </span>
                  
                  {isFullyCompleted ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      <Check className="w-3 h-3" />
                      Pedido completado
                    </span>
                  ) : isUrgent ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-600 text-white animate-pulse">
                      <AlertTriangle className="w-3 h-3" />
                      {days === 0 ? 'Hoy' : days < 0 ? 'Vencido' : `${days} día${days !== 1 ? 's' : ''}`}
                    </span>
                  ) : isDynPriority ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
                      <AlertTriangle className="w-3 h-3" />
                      {days > 0 ? `${days} días` : days === 0 ? 'Hoy' : 'Vencido'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                      {days > 0 ? `${days} días` : days === 0 ? 'Hoy' : 'Vencido'}
                    </span>
                  )}
                </div>

                <div className="flex gap-2 flex-wrap mb-4">
                  <span className="bg-muted text-muted-foreground border border-border text-[11px] px-2 py-0.5 rounded flex items-center gap-1">
                    <Check className="w-3 h-3 text-muted-foreground" />
                    {p.disciplina}
                  </span>
                  <span className="bg-muted text-muted-foreground border border-border text-[11px] px-2 py-0.5 rounded flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-muted-foreground" />
                    Entrega: {p.entrega}
                  </span>
                  <span className="bg-muted text-muted-foreground border border-border text-[11px] px-2 py-0.5 rounded flex items-center gap-1">
                    <FileText className="w-3 h-3 text-muted-foreground" />
                    {totalOrdenes} orden{totalOrdenes !== 1 ? 'es' : ''}
                  </span>
                  {totalKits > 0 && (
                    <span className="bg-violet-50 text-violet-700 border border-violet-200 text-[11px] px-2 py-0.5 rounded flex items-center gap-1">
                      <Package className="w-3 h-3 text-violet-600" />
                      {totalKits} kit{totalKits !== 1 ? 's' : ''}
                    </span>
                  )}
                  <span className="bg-muted text-muted-foreground border border-border text-[11px] px-2 py-0.5 rounded">
                    {allAreaActs.length} actividades
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="w-full bg-muted border border-border/50 h-2 rounded-full overflow-hidden">
                    <div className="bg-green-600 h-full transition-all duration-300" style={{ width: `${areaProgress}%` }}></div>
                  </div>
                  <div className="text-[11px] text-muted-foreground flex justify-between">
                    <span>{doneAreaActs}/{allAreaActs.length} actividades completadas</span>
                    <span className="font-semibold text-foreground">{areaProgress}%</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  // Render para el flujo detallado de actividades por pedido y orden
  const renderActividadesView = () => {
    if (!currentPedido) return null;

    const allOrdenes = currentPedido.ordenes || [];
    const ordIndep = allOrdenes.filter((o) => !o.kitId);
    const ordKits = allOrdenes.filter((o) => o.kitId);

    const areasDisponibles = currentOrden
      ? [...new Set((currentOrden.actividades || []).map((a) => a.area))]
      : [];
    const filterColor = actividadAreaFilter === '__todos__' ? '#185FA5' : (effectiveColorMap[actividadAreaFilter] || '#185FA5');
    const isOwnArea = actividadAreaFilter === area;
    const isTodos = actividadAreaFilter === '__todos__';

    const filteredActs = currentOrden
      ? isTodos
        ? (currentOrden.actividades || [])
        : (currentOrden.actividades || []).filter((a) => a.area === actividadAreaFilter)
      : [];

    const completadasCount = filteredActs.filter((a) => a.completada).length;
    const totalActividades = filteredActs.length;

    const myActs = currentOrden ? (currentOrden.actividades || []).filter((a) => a.area === area) : [];
    const myDone = myActs.filter((a) => a.completada).length;
    const myPct = myActs.length ? Math.round((myDone / myActs.length) * 100) : 0;

    const myAreaConfirmada = currentOrden ? esAreaConfirmada(currentOrden, area, entregas, finalizaciones) : false;
    const myPctMostrado = calcularPctMostrado(myDone, myActs.length, myAreaConfirmada);

    const renderActItem = (a, origIdx) => {
      const canToggle = a.area === area;
      return (
        <div key={origIdx} className={`flex items-start gap-3 p-3 border border-border rounded-lg mb-2 bg-card ${!canToggle ? 'opacity-75' : ''}`}>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: effectiveColorMap[a.area] || filterColor }}>
              {a.area}
            </span>
            <span className={`text-sm font-semibold text-foreground ${a.completada ? 'line-through opacity-50' : ''}`}>
              {a.nombre}
            </span>
            {a.tipo && <span className="text-xs text-muted-foreground block mt-0.5">{a.tipo}</span>}
          </div>
          {canToggle ? (
            <button
              onClick={() => toggleActividad(currentOrden.id, origIdx)}
              className={`w-5 h-5 rounded-full border border-border flex items-center justify-center transition-all cursor-pointer ${
                a.completada ? 'bg-green-600 border-green-600 text-white' : 'bg-white hover:border-green-600 hover:text-green-600 text-transparent'
              }`}
              title="Completar Actividad"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="w-5 h-5 rounded-full border border-border/80 bg-muted flex items-center justify-center text-muted-foreground shrink-0" title="Solo lectura">
              <Lock className="w-3 h-3" />
            </span>
          )}
        </div>
      );
    };

    const renderOrdenItem = (o) => (
      <div
        key={o.id}
        onClick={() => setCurrentOrden(o)}
        className={`border rounded-lg p-3 mb-2 cursor-pointer hover:bg-accent/40 transition-colors ${
          currentOrden && currentOrden.id === o.id ? 'border-primary bg-primary/5' : 'border-border bg-card'
        }`}
      >
        <span className="text-[10px] font-bold text-primary block">{o.id}</span>
        <span className="text-sm font-semibold text-foreground block">{o.nombre}</span>
        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold mt-1.5 ${
          o.estado === 'Completado' ? 'bg-green-100 text-green-800' : o.estado === 'En progreso' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'
        }`}>
          {o.estado}
        </span>
      </div>
    );

    return (
      <div className={`flex flex-col h-full ${currentView === 'actividades' ? '' : 'hidden'}`}>
        <div className="flex items-center justify-between p-4 bg-card border-b border-border">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView('pedidos')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-border rounded-lg hover:bg-accent transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver</span>
            </button>
            <div className="w-px h-6 bg-border"></div>
            <div>
              <h2 className="text-sm font-bold text-foreground">{currentPedido.id} — {currentPedido.equipo}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{currentPedido.disciplina} · {allOrdenes.length} órdenes</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden p-4">
          <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_280px] gap-4 h-full">
            
            {/* COLUMNA 1: Órdenes (Split: Independientes vs Kits) */}
            <div className="bg-card border border-border rounded-xl flex flex-col overflow-hidden h-full">
              <div className="px-4 py-2.5 text-xs font-bold bg-muted/30 border-b border-border flex justify-between items-center text-foreground uppercase tracking-wider">
                <span>Órdenes</span>
                <span className="bg-border text-foreground px-2 py-0.5 rounded-full text-[10px] font-medium">{allOrdenes.length}</span>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                {ordIndep.length > 0 && (
                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2 px-1">Independientes</span>
                    {ordIndep.map(renderOrdenItem)}
                  </div>
                )}
                {ordKits.length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2 px-1">En Kits</span>
                    {ordKits.map((o) => (
                      <div key={o.id} className="mb-3">
                        {o.kitNombre && (
                          <span className="text-[10px] text-muted-foreground px-1.5 italic font-medium block mb-1">Kit: {o.kitNombre}</span>
                        )}
                        {renderOrdenItem(o)}
                      </div>
                    ))}
                  </div>
                )}
                {allOrdenes.length === 0 && (
                  <div className="text-center text-xs text-muted-foreground py-10">Sin órdenes en este pedido</div>
                )}
              </div>
            </div>

            {/* COLUMNA 2: Actividades (Filtros por área) */}
            <div className="bg-card border border-border rounded-xl flex flex-col overflow-hidden h-full">
              <div className="px-4 py-2 bg-muted/30 border-b border-border flex justify-between items-center text-foreground">
                <span className="text-xs font-bold uppercase tracking-wider">Actividades</span>
                {currentOrden && (
                  <select
                    className="text-xs font-semibold border-none bg-transparent outline-none cursor-pointer focus:ring-0 max-w-[150px] text-right"
                    value={actividadAreaFilter}
                    onChange={(e) => setActividadAreaFilter(e.target.value)}
                    style={{ color: filterColor }}
                  >
                    <option value="__todos__">Todos</option>
                    {areasDisponibles.map((a) => (
                      <option key={a} value={a}>{a === area ? `${a} (tú)` : a}</option>
                    ))}
                  </select>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                {!currentOrden ? (
                  <div className="text-center text-xs text-muted-foreground py-20">
                    <ArrowLeft className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    Selecciona una orden de la lista
                  </div>
                ) : filteredActs.length === 0 ? (
                  <div className="text-center text-xs text-muted-foreground py-20">
                    Sin actividades de {isTodos ? 'ningún área' : actividadAreaFilter}
                  </div>
                ) : isTodos ? (
                  (() => {
                    const rawUniqueAreas = [...new Set(filteredActs.map((a) => a.area))];
                    const uniqueAreas = rawUniqueAreas.sort((a, b) => {
                      if (a === area) return -1;
                      if (b === area) return 1;
                      return 0;
                    });
                    
                    return uniqueAreas.map((areaName) => {
                      const areaActs = filteredActs.filter((a) => a.area === areaName);
                      const pending = areaActs.filter((a) => !a.completada);
                      const done = areaActs.filter((a) => a.completada);
                      return (
                        <div key={areaName} className="mb-4">
                          <span className="text-xs font-bold block pb-1 border-b border-border mb-2 uppercase tracking-wide" style={{ color: effectiveColorMap[areaName] || '#185FA5' }}>
                            {areaName}{areaName === area ? ' (tú)' : ''}
                          </span>
                          {pending.length > 0 && (
                            <div className="mb-2">
                              <span className="text-[9px] font-bold text-muted-foreground uppercase block mb-1 px-1">Por completar</span>
                              {pending.map((a) => renderActItem(a, currentOrden.actividades.indexOf(a)))}
                            </div>
                          )}
                          {done.length > 0 && (
                            <div>
                              <span className="text-[9px] font-bold text-muted-foreground uppercase block mb-1 px-1">Completadas</span>
                              {done.map((a) => {
                                const idx = currentOrden.actividades.indexOf(a);
                                return (
                                  <div key={idx} className="flex items-start gap-3 p-3 border border-border rounded-lg mb-2 bg-card opacity-60">
                                    <div className="flex-1 min-w-0">
                                      <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: effectiveColorMap[a.area] || filterColor }}>
                                        {a.area}
                                      </span>
                                      <span className="text-sm font-semibold text-foreground line-through">
                                        {a.nombre}
                                      </span>
                                    </div>
                                    {a.area === area ? (
                                      <button
                                        onClick={() => toggleActividad(currentOrden.id, idx)}
                                        className="w-5 h-5 rounded-full border border-green-600 bg-green-600 flex items-center justify-center text-white cursor-pointer"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                      </button>
                                    ) : (
                                      <span className="w-5 h-5 rounded-full border border-border/80 bg-muted/50 text-muted-foreground/60 flex items-center justify-center shrink-0">
                                        <Check className="w-3.5 h-3.5" />
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()
                ) : (
                  <>
                    {!isOwnArea && (
                      <div className="flex items-center gap-2 p-2.5 mb-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-xs font-medium">
                        <Eye className="w-4 h-4 text-amber-600" />
                        <span>Modo de solo lectura — Área {actividadAreaFilter}</span>
                      </div>
                    )}
                    {filteredActs.filter((a) => !a.completada).length > 0 && (
                      <div className="mb-3">
                        <span className="text-[9px] font-bold text-muted-foreground uppercase block mb-1 px-1">Por completar</span>
                        {filteredActs.filter((a) => !a.completada).map((a) => renderActItem(a, currentOrden.actividades.indexOf(a)))}
                      </div>
                    )}
                    {completadasCount > 0 && (
                      <div>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase block mb-1 px-1">Completadas</span>
                        {filteredActs.filter((a) => a.completada).map((a) => {
                          const origIdx = currentOrden.actividades.indexOf(a);
                          const canToggle = a.area === area;
                          return (
                            <div key={origIdx} className="flex items-start gap-3 p-3 border border-border rounded-lg mb-2 bg-card opacity-60">
                              <div className="flex-1 min-w-0">
                                <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: effectiveColorMap[a.area] || filterColor }}>
                                  {a.area}
                                </span>
                                <span className="text-sm font-semibold text-foreground line-through">
                                  {a.nombre}
                                </span>
                              </div>
                              {canToggle ? (
                                <button
                                  onClick={() => toggleActividad(currentOrden.id, origIdx)}
                                  className="w-5 h-5 rounded-full border border-green-600 bg-green-600 flex items-center justify-center text-white cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <span className="w-5 h-5 rounded-full border border-border/85 bg-muted/50 text-muted-foreground/60 flex items-center justify-center shrink-0">
                                  <Check className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* COLUMNA 3: Detalles de la Orden */}
            <div className="bg-card border border-border rounded-xl flex flex-col overflow-hidden h-full">
              <div className="px-4 py-2.5 text-xs font-bold bg-muted/30 border-b border-border uppercase tracking-wider text-foreground">
                Detalles de orden
              </div>
              {!currentOrden ? (
                <div className="text-center text-xs text-muted-foreground py-20 flex-1">Sin orden seleccionada</div>
              ) : (
                <div className="flex-1 overflow-y-auto flex flex-col">
                  {/* General */}
                  <div className="p-4 border-b border-border">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Orden</span>
                    <span className="text-sm font-bold text-foreground block mt-0.5">{currentOrden.nombre}</span>
                    <span className="text-xs text-muted-foreground block font-mono">{currentOrden.id}</span>
                  </div>

                  {/* Observaciones */}
                  {currentOrden.observaciones?.trim() ? (
                    <CollapsibleSection title="Observaciones generales">
                      <p className="text-xs text-muted-foreground leading-relaxed">{currentOrden.observaciones}</p>
                    </CollapsibleSection>
                  ) : (
                    <div className="p-4 border-b border-border">
                      <p className="text-xs text-muted-foreground italic">Sin información adicional</p>
                    </div>
                  )}

                  {/* Prendas */}
                  <div className="p-4 border-b border-border">
                    <button
                      onClick={() => setOpen(!open)}
                      className="flex w-full items-center justify-between font-sans text-xs font-bold text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground transition-colors"
                    >
                      <span>Prendas</span>
                      {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    {open && (
                      <div className="mt-3 space-y-2">
                        {currentOrden.clothes && currentOrden.clothes.length > 0 ? (
                          currentOrden.clothes.map((c, idx) => {
                            const tipo = c.name || "";
                            const cantidad = c.conf?.tot ?? c.qty ?? "";
                            const talla = c.conf?.size || c.conf?.talla || c.talla || "N/A";
                            const genero = c.conf?.type
                              ? c.conf.type.charAt(0).toUpperCase() + c.conf.type.slice(1)
                              : "N/A";
                            return (
                              <div key={idx} className="text-xs flex items-center gap-2 font-medium text-foreground">
                                <Shirt className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                                <span>
                                  <strong>{tipo}</strong> x{cantidad}{" "}
                                  <span className="text-muted-foreground text-[10px]">({talla} · {genero})</span>
                                </span>
                              </div>
                            );
                          })
                        ) : (
                          currentOrden.prendas?.map((p, idx) => (
                            <div key={idx} className="text-xs flex items-center gap-2 font-medium text-foreground">
                              <Shirt className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                              <span>{p}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  {/* Archivos adjuntos */}
                  {(() => {
                    const allAdjuntos = currentOrden.adjuntos || [];
                    if (allAdjuntos.length === 0) {
                      return (
                        <div className="p-4 border-b border-border">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Archivos adjuntos</span>
                          <p className="text-xs text-muted-foreground italic mt-1">Sin archivos adjuntos</p>
                        </div>
                      );
                    }
                    const imageExts = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'];
                    const isImage = (a) => a.type?.startsWith('image/') || imageExts.includes(a.nombre?.split('.').pop()?.toLowerCase() || '');
                    const images = allAdjuntos.filter(isImage);
                    const docs = allAdjuntos.filter((a) => !isImage(a));
                    const visibleImages = showAllAdjuntos ? images : images.slice(0, 10);
                    const visibleDocs = showAllAdjuntos ? docs : docs.slice(0, Math.max(0, 10 - visibleImages.length));

                    return (
                      <CollapsibleSection title="Archivos adjuntos">
                        <div className="space-y-3">
                          {images.length > 0 && (
                            <div>
                              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">Imágenes</span>
                              <div className="grid grid-cols-4 gap-2">
                                {visibleImages.map((img, idx) => (
                                  <div
                                    key={img.id || idx}
                                    onClick={() => setLightboxIndex(idx)}
                                    className="aspect-square border border-border rounded-lg overflow-hidden cursor-pointer bg-muted/30 hover:opacity-90 transition-opacity"
                                    title={img.nombre}
                                  >
                                    <img src={img.dataUrl} alt={img.nombre} className="w-full h-full object-cover" />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          {docs.length > 0 && visibleDocs.length > 0 && (
                            <div>
                              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">Documentos</span>
                              <div className="space-y-1">
                                {visibleDocs.map((doc, idx) => (
                                  <div
                                    key={doc.id || idx}
                                    onClick={() => window.open(doc.dataUrl, '_blank')}
                                    className="flex items-center gap-2 p-2 border border-border rounded-lg bg-muted/20 hover:bg-accent/40 cursor-pointer text-xs transition-colors overflow-hidden truncate"
                                    title={`Abrir ${doc.nombre}`}
                                  >
                                    <FileText className="w-4 h-4 text-primary shrink-0" />
                                    <span className="truncate">{doc.nombre}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </CollapsibleSection>
                    );
                  })()}

                  {/* Progreso del Área */}
                  <div className="p-4 border-b border-border">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Mi progreso — {area}</span>
                    <div className="w-full bg-muted border border-border/50 h-2 rounded-full overflow-hidden mt-2">
                      <div className="h-full transition-all duration-300" style={{ width: `${myPctMostrado}%`, backgroundColor: areaColor }}></div>
                    </div>
                    <span className="text-[11px] text-muted-foreground block mt-1">{myDone}/{myActs.length} completadas · {myPctMostrado}%</span>
                  </div>

                  {/* Controladores de Entrega / Finalización */}
                  {(() => {
                    const areaSeq = currentOrden.areaSequence || [];
                    const finalSeq = areaSeq.length > 0 ? areaSeq : [...new Set((currentOrden.actividades || []).map((a) => a.area))];
                    const myAreaIdx = finalSeq.indexOf(area);

                    if (myAreaIdx === -1) return null;

                    const isLastArea = myAreaIdx === finalSeq.length - 1;
                    const canSubmit = myPct === 100;

                    const miEntregaRegistrada = (entregas || []).find(
                      (e) => e.ordenId === currentOrden.id && e.areaOrigen === area
                    );

                    if (isLastArea) {
                      const estaFinalizada = (finalizaciones || []).find(
                        (f) => f.ordenId === currentOrden.id
                      );

                      if (estaFinalizada) {
                        return (
                          <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 m-3 space-y-2">
                            <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" />
                              PRODUCCIÓN FINALIZADA
                            </span>
                            <div className="text-xs text-foreground space-y-1">
                              <p className="font-semibold">Se ha notificado el fin del lote a Atención al Cliente</p>
                              <p><span className="text-muted-foreground font-medium">Finalizado por:</span> {estaFinalizada.responsable || '—'}</p>
                              {estaFinalizada.observaciones && <p className="italic text-muted-foreground">"{estaFinalizada.observaciones}"</p>}
                              {estaFinalizada.fecha && <p className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> {estaFinalizada.fecha}</p>}
                            </div>
                          </div>
                        );
                      }

                      const areasPrevias = finalSeq.slice(0, -1);
                      const todasAreasPreviasConfirmadas = areasPrevias.every((areaName) => esAreaConfirmada(currentOrden, areaName, entregas, finalizaciones));
                      const canFinalize = canSubmit && todasAreasPreviasConfirmadas;

                      return (
                        <div className="p-4 border-b border-border">
                          <button
                            disabled={!canFinalize}
                            onClick={() => setIsFinalizacionModalOpen(true)}
                            className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-semibold text-xs border text-white transition-all ${
                              canFinalize ? 'bg-green-600 border-green-700 cursor-pointer hover:bg-green-700' : 'bg-green-600/50 border-green-600/30 cursor-not-allowed opacity-60'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Notificar finalización
                          </button>
                          {!canFinalize && (
                            <p className="text-[10px] text-destructive text-center mt-2.5 font-medium leading-normal">
                              {!canSubmit
                                ? 'Completa todas tus actividades para notificar'
                                : 'Espera a que las demás áreas entreguen su material'}
                            </p>
                          )}
                        </div>
                      );
                    } else {
                      if (miEntregaRegistrada) {
                        return (
                          <div className="p-4 bg-green-50 rounded-xl border border-green-200 m-3 space-y-2">
                            <span className="text-xs font-bold text-green-700 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" />
                              MATERIAL ENTREGADO
                            </span>
                            <div className="text-xs text-foreground space-y-1">
                              <p><span className="text-muted-foreground font-medium">Entregó:</span> {miEntregaRegistrada.solicitante} <span className="text-muted-foreground text-[10px]">({miEntregaRegistrada.areaOrigen})</span></p>
                              <p><span className="text-muted-foreground font-medium">Recibió:</span> {miEntregaRegistrada.validador} <span className="text-muted-foreground text-[10px]">({miEntregaRegistrada.areaDestino})</span></p>
                              {miEntregaRegistrada.fecha && <p className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> {miEntregaRegistrada.fecha}</p>}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div className="p-4 border-b border-border">
                          <button
                            disabled={!canSubmit}
                            onClick={() => setIsEntregaModalOpen(true)}
                            className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-semibold text-xs border text-white transition-all ${
                              canSubmit ? 'bg-green-600 border-green-700 cursor-pointer hover:bg-green-700' : 'bg-green-600/50 border-green-600/30 cursor-not-allowed opacity-60'
                            }`}
                          >
                            <Package className="w-4 h-4" />
                            Entregar material
                          </button>
                          {!canSubmit && (
                            <p className="text-[10px] text-destructive text-center mt-2.5 font-medium">
                              Completa todas tus actividades para entregar
                            </p>
                          )}
                        </div>
                      );
                    }
                  })()}

                  {/* Reportar Incidencia */}
                  <div className="p-4 mt-auto">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2">¿Algo salió mal?</span>
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors text-xs font-semibold cursor-pointer"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Reportar incidencia
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    );
  };

  // Render para el listado de incidencias del sistema
  const renderIncidenciasView = () => (
    <div className={`flex flex-col h-full ${currentView === 'incidencias' ? '' : 'hidden'}`}>
      <div className="p-5 bg-card border-b border-border">
        <h2 className="text-lg font-bold text-foreground">Incidencias del sistema</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Gestiona reportes enviados y recibidos de tu área</p>
      </div>

      <div className="flex bg-card border-b border-border px-5 gap-1 shrink-0">
        <button
          onClick={() => setIncFilter('enviadas')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            incFilter === 'enviadas' ? 'text-primary border-primary font-bold' : 'text-muted-foreground border-transparent hover:text-foreground'
          }`}
        >
          Enviadas por mí
        </button>
        <button
          onClick={() => setIncFilter('recibidas')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            incFilter === 'recibidas' ? 'text-primary border-primary font-bold' : 'text-muted-foreground border-transparent hover:text-foreground'
          }`}
        >
          Recibidas en mi área
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {filteredIncidencias.length === 0 ? (
          <div className="text-center text-muted-foreground py-20 bg-card border border-border rounded-2xl">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-muted-foreground/60" />
            <p className="text-sm">No hay incidencias en esta sección.</p>
          </div>
        ) : (
          filteredIncidencias.map((inc) => {
            const areasLabel = formatAreasLabel(getAreasAsignadas(inc));
            const estadoActual = inc.resuelta ? 'resuelta' : (inc.estado || 'aceptada');
            const estadoLabelMap = {
              pendiente: 'Enviada',
              aceptada: 'Activa — en corrección',
              rechazada: 'Rechazada',
              resuelta: 'Incidencia resuelta',
            };
            const estadoColorMap = {
              pendiente: 'text-amber-600',
              aceptada: 'text-green-600',
              rechazada: 'text-destructive',
              resuelta: 'text-green-600',
            };
            const isEnviada = incFilter === 'enviadas';
            return (
              <div key={inc.id} className={`bg-card border border-border rounded-xl p-5 ${inc.resuelta ? 'opacity-75 shadow-sm' : 'shadow-md'}`}>
                
                <div className="flex items-center justify-between border-b border-border pb-3 mb-4 flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-foreground flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4 text-destructive" />
                      {inc.id}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${SEV_BADGE[inc.severidad] || 'bg-slate-100 text-slate-800 border border-slate-200'}`}>
                      Severidad: {inc.severidad || '—'}
                    </span>
                  </div>
                  <span className={`text-xs font-bold flex items-center gap-1.5 ${estadoColorMap[estadoActual] || 'text-amber-600'}`}>
                    <ShieldCheck className="w-4 h-4" />
                    {estadoLabelMap[estadoActual] || estadoActual}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex gap-2 flex-wrap">
                    <span className="bg-muted border border-border text-[11px] px-2 py-0.5 rounded text-foreground font-semibold">Pedido: {inc.pedido}</span>
                    <span
                      onClick={() => handleOpenOrdenPedido(inc.orden, inc.pedido)}
                      className="bg-muted hover:bg-accent border border-border text-[11px] px-2 py-0.5 rounded text-primary font-bold cursor-pointer transition-colors"
                    >
                      Orden: {inc.orden}
                    </span>
                    <span className="bg-blue-50 border border-blue-100 text-blue-800 text-[11px] px-2 py-0.5 rounded font-semibold">Reporta: {inc.areaReporta}</span>
                    <span className="bg-slate-50 border border-slate-200 text-slate-800 text-[11px] px-2 py-0.5 rounded font-semibold">Asignada a: {areasLabel}</span>
                    {inc.personaValida && <span className="bg-muted border border-border text-[11px] px-2 py-0.5 rounded text-muted-foreground">Valida: {inc.personaValida}</span>}
                    <span className="bg-muted border border-border text-[11px] px-2 py-0.5 rounded text-muted-foreground flex items-center gap-1 font-medium"><Calendar className="w-3.5 h-3.5" /> {inc.fecha}</span>
                  </div>
                  
                  <div className="text-sm text-muted-foreground leading-relaxed mt-2.5">
                    <p><span className="font-semibold text-foreground">Problema: </span>{inc.desc}</p>
                    <p className="mt-1"><span className="font-semibold text-foreground">Acción sugerida: </span>{inc.acciones}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border mt-4 pt-3 flex-wrap gap-2">
                  <span className="text-xs text-muted-foreground">
                    {isEnviada
                      ? (estadoActual === 'resuelta' ? '✓ Corrección completada' : `✓ Enviada a ${areasLabel}`)
                      : inc.resuelta ? '✓ Registro cerrado' : '⏱ Pendiente de completar'}
                  </span>
                  {!isEnviada && !inc.resuelta && (
                    <button
                      onClick={() => handleResolverIncidencia(inc.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Marcar resuelta
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background flex-col md:flex-row text-foreground overflow-hidden">
      
      {/* SIDEBAR */}
      <Sidebar
        title="UniformesPro"
        subtitle="Portal Empleados"
        menuItems={[
          {
            id: 'pedidos',
            label: 'Mis Pedidos',
            icon: ClipboardList,
            path: '#',
          },
          {
            id: 'incidencias',
            label: 'Incidencias',
            icon: AlertTriangle,
            path: '#',
            badge: incidenciasPendientesTotales,
          },
        ]}
        user={{
          initials: areaInitials,
          role: area,
          name: 'Portal Empleados',
        }}
        activeId={currentView === 'incidencias' ? 'incidencias' : 'pedidos'}
        onItemClick={(item) => {
          if (item.id === 'incidencias') setCurrentView('incidencias');
          else setCurrentView('pedidos');
        }}
        onLogout={() => setIsLogoutModalOpen(true)}
      />

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 overflow-y-auto relative h-full bg-background">
        {currentView === 'pedidos' && renderPedidosView()}
        {currentView === 'actividades' && renderActividadesView()}
        {currentView === 'incidencias' && renderIncidenciasView()}
      </main>

      {/* OVERLAY MODALES Y POPUPS */}

      {/* Modal Incidencia */}
      <IncidentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentOrden={currentOrden}
        area={area}
        areaOptions={areaOptions}
        onSubmit={handleSubmitIncident}
      />

      {/* Modal Entrega de Material */}
      <EntregaModal
        isOpen={isEntregaModalOpen}
        onClose={() => setIsEntregaModalOpen(false)}
        area={area}
        entregaAreaOptions={entregaAreaOptions}
        onSubmit={handleSubmitEntrega}
      />

      {/* Modal Finalización de Producción */}
      <FinalizacionModal
        isOpen={isFinalizacionModalOpen}
        onClose={() => setIsFinalizacionModalOpen(false)}
        onSubmit={handleSubmitFinalizacion}
      />

      {/* Lightbox Carrusel */}
      {currentOrden && (
        <Lightbox
          images={currentOrden.adjuntos || []}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      )}

      {/* Modal de Cierre de Sesión */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={() => onLogout?.()}
      />

      {/* Toast Alert */}
      {toast.visible && (
        <div
          className="fixed bottom-5 right-5 px-4 py-2.5 rounded-lg text-xs font-semibold shadow-xl border z-50 animate-in fade-in slide-in-from-bottom-5 duration-300"
          style={{ background: toast.bg, color: toast.color, borderColor: toast.color + '30' }}
        >
          {toast.msg}
        </div>
      )}

    </div>
  );
}
