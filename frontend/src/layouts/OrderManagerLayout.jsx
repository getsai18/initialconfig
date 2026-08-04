import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import Topbar from '@/modules/auth/preConfig/pages/TopBar';
import ClientesScreen from '@/modules/auth/preConfig/clientes/pages/ClientesScreen';
import PedidosScreen from '@/modules/auth/preConfig/pedidos/pages/PedidosScreen';
import DetallePedidoScreen from '@/modules/auth/preConfig/pedidos/pages/DetallePedidoScreen';
import NuevaOrdenScreen from '@/modules/auth/preConfig/orders/pages/NuevaOrdenScreen';
import IncidenciasGestorScreen from '@/modules/auth/preConfig/incidencias/pages/IncidenciasGestorScreen';
import ConfirmModal from '@/modules/auth/preConfig/shared/components/ConfirmModal';
import OrdenDetalleModal from '@/modules/auth/preConfig/orders/components/OrdenDetalleModal';
import ActividadesModal from '@/modules/auth/preConfig/orders/components/ActividadesModal';
import KitModal from '@/modules/auth/preConfig/shared/components/KitModal';
import KitOrdenesModal from '@/modules/auth/preConfig/shared/components/KitOrdenesModal';
import LogoutModal from '@/kernel/components/LogoutModal';
import { Sidebar } from './Sidebar';
import { UserCircle, ClipboardCheck, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/kernel/context/AuthContext';
import { ConfirmacionesMaterial } from '@/modules/auth/initialConfig/materialCheck/pages/ConfirmacionesMaterial';
import ClientesService from '@/modules/auth/initialConfig/clientes/services/ClientesService';
import AreasService from '@/modules/auth/initialConfig/areas/services/AreasService';
import IncidenciasService from '@/modules/auth/initialConfig/incidents/services/IncidenciasService';
import PedidosService from '@/modules/auth/preConfig/pedidos/services/PedidosService';
import OrdenesService from '@/modules/auth/preConfig/orders/services/OrdenesService';
import KitsService from '@/modules/auth/preConfig/kits/services/KitsService';
import { isApiError, apiErrorMessage } from '@/kernel/api/apiErrors';
import {
  adaptCliente, adaptPedido, adaptOrden, adaptKit, adaptAdjunto,
  buildOrdenPayload, buildPrendasPayload,
} from '@/modules/auth/preConfig/utils/adapters';

export default function OrderManagerLayout({ onLogout = null }) {
  const { user } = useAuth();
  const [clientes, setClientes] = useState([]);
  const [dbLoading, setDbLoading] = useState(true);

  function updateCliente(cid, updater) {
    setClientes((prev) => prev.map((c) => (c.id === cid ? updater(c) : c)));
  }

  function updatePedido(cid, pid, updater) {
    updateCliente(cid, (c) => ({ ...c, pedidos: c.pedidos.map((p) => (p.id === pid ? updater(p) : p)) }));
  }

  /** Trae ordenes + kits + adjuntos reales de un pedido y los mete en el
   *  cliente/pedido correspondiente — se reusa después de cada mutación
   *  (crear/eliminar orden, kit, adjunto…) para no llevar estado optimista
   *  que se puede desincronizar del backend. */
  async function cargarDetallePedido(cid, pid) {
    try {
      const [ordenesRes, kitsRes, adjuntosRes] = await Promise.all([
        PedidosService.getOrdenes(pid),
        PedidosService.getKits(pid),
        PedidosService.getAdjuntos(pid),
      ]);
      if (isApiError(ordenesRes) || isApiError(kitsRes) || isApiError(adjuntosRes)) {
        throw new Error('No se pudo cargar el detalle del pedido.');
      }
      const ordenes = (Array.isArray(ordenesRes) ? ordenesRes : []).map(adaptOrden);
      const kits = (Array.isArray(kitsRes) ? kitsRes : []).map(adaptKit);
      const adjuntos = (Array.isArray(adjuntosRes) ? adjuntosRes : []).map(adaptAdjunto);
      updatePedido(cid, pid, (p) => ({ ...p, ordenes, kits, adjuntos, detalleLoaded: true }));
    } catch {
      toast.error('No se pudo cargar el detalle del pedido.');
    }
  }

  /** Trae el historial de pedidos de un cliente una sola vez (pedidosLoaded
   *  evita refetch en cada render/efecto — ver uso en el useEffect de rutas,
   *  necesario para que un refresh directo en /clientes/X/pedidos funcione
   *  igual que navegar ahí haciendo clic). */
  async function asegurarPedidosCliente(cid) {
    const c = clientes.find((cli) => cli.id === cid);
    if (!c || c.pedidosLoaded) return;
    try {
      const res = await ClientesService.getHistorial(cid, { size: 100 });
      if (isApiError(res)) throw new Error(apiErrorMessage(res));
      const pedidos = Array.isArray(res?.content) ? res.content : [];
      updateCliente(cid, (cl) => ({ ...cl, pedidos: pedidos.map(adaptPedido), pedidosLoaded: true }));
    } catch {
      toast.error('No se pudieron cargar los pedidos de este equipo.');
    }
  }

  async function asegurarDetallePedido(cid, pid) {
    const c = clientes.find((cli) => cli.id === cid);
    const p = c?.pedidos.find((ped) => ped.id === pid);
    if (!p || p.detalleLoaded) return;
    await cargarDetallePedido(cid, pid);
  }

  const fetchClientesData = async () => {
    try {
      setDbLoading(true);
      const res = await ClientesService.getResumen({ size: 100 });
      if (isApiError(res)) throw new Error(apiErrorMessage(res));
      const list = Array.isArray(res?.content) ? res.content : [];
      setClientes(list.map(adaptCliente));
    } catch (e) {
      console.warn('Error al cargar clientes desde backend API:', e);
      toast.error('No se pudieron cargar los equipos.');
    } finally {
      setDbLoading(false);
    }
  };

  useEffect(() => {
    fetchClientesData();
  }, []);

  const [incidencias, setIncidencias] = useState([]);

  useEffect(() => {
    IncidenciasService.getAll()
      .then((res) => {
        const list = Array.isArray(res) ? res : (res?.data || res?.content || []);
        if (list.length > 0) setIncidencias(list);
      })
      .catch(console.warn);
  }, []);

  const [areasCatalogo, setAreasCatalogo] = useState([]);

  useEffect(() => {
    AreasService.getAll()
      .then((res) => {
        const list = Array.isArray(res?.content) ? res.content : [];
        setAreasCatalogo(list);
      })
      .catch(console.warn);
  }, []);

  const incidenciasPendientes = incidencias.filter(i => {
    if (i.resuelta || i.estado === 'resuelta' || i.estado === 'rechazada') return false;
    return true;
  }).length;

  const location = useLocation();
  const navigate = useNavigate();
  const [clienteActivoId, setClienteActivoId] = useState(null);
  const [pedidoActivoId, setPedidoActivoId] = useState(null);
  const [subScreen, setSubScreen] = useState('clientes');

  const clienteActivo = clientes.find(c => c.id === clienteActivoId) || null;
  const pedidoActivo = clienteActivo?.pedidos.find((p) => p.id === pedidoActivoId) || null;

  const screen = location.pathname.startsWith('/confirmaciones')
    ? 'confirmaciones'
    : location.pathname.startsWith('/incidencias')
      ? 'incidencias'
      : subScreen;

  const [tipoDiseno, setTipoDiseno] = useState('Nuevo');
  const [prendasSeleccionadas, setPrendasSeleccionadas] = useState([]);
  const [clothesData, setClothesData] = useState([]);
  const [adjuntosData, setAdjuntosData] = useState([]);
  const [areasActivas, setAreasActivas] = useState(null);
  const [areasSecuencia, setAreasSecuencia] = useState([]);
  const [substepActual, setSubstepActual] = useState(1);
  const [maxSubstep, setMaxSubstep] = useState(1);
  const [kitDestino, setKitDestino] = useState(null);
  const [disciplina, setDisciplina] = useState('');
  const [categoria, setCategoria] = useState('');
  const [tipoSolicitud, setTipoSolicitud] = useState('');
  const [observaciones, setObservaciones] = useState('');

  const [confirmData, setConfirmData] = useState(null);
  const [kitModalVisible, setKitModalVisible] = useState(false);
  const [kitOrdModalVisible, setKitOrdModalVisible] = useState(false);
  const [kitOrdTargetId, setKitOrdTargetId] = useState(null);
  const [actModalVisible, setActModalVisible] = useState(false);
  const [actModalAreaIdx, setActModalAreaIdx] = useState(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const [ordenDetalleVisible, setOrdenDetalleVisible] = useState(false);
  const [ordenDetalleId, setOrdenDetalleId] = useState(null);

  function resetNuevaOrdenForm() {
    setTipoDiseno('Nuevo');
    setPrendasSeleccionadas([]);
    setClothesData([]);
    setAdjuntosData([]);
    // Seed real: antes quedaba en null y el paso "Áreas" del wizard nunca
    // renderizaba nada — areasCatalogo son las áreas reales de /areas
    // (initialConfig), no un catálogo hardcodeado. El color es solo
    // decorativo en la UI (Area.java no tiene ese campo) y cae a gris si
    // no viene definido.
    setAreasActivas(areasCatalogo.map((a) => ({ nombre: a.nombre, color: a.color, activa: false, actividades: [] })));
    setAreasSecuencia([]);
    setSubstepActual(1);
    setMaxSubstep(1);
    setKitDestino(null);
    setDisciplina('');
    setCategoria('');
    setTipoSolicitud('');
    setObservaciones('');
  }

  const cIndex = (clientes.findIndex(c => c.id === clienteActivoId) + 1) || 1;
  const pIndex = ((clienteActivo?.pedidos || []).findIndex(p => p.id === pedidoActivoId) + 1) || 1;

  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith('/confirmaciones') || path.startsWith('/incidencias')) return;

    const nuevaOrdMatch = path.match(/^\/clientes\/([^/]+)\/pedidos\/([^/]+)\/nueva-orden/);
    if (nuevaOrdMatch) {
      const [, cKey, pKey] = nuevaOrdMatch;
      const c = clientes.find((cli, idx) => String(idx + 1) === cKey || cli.id === cKey) || clientes[0];
      if (c) {
        setClienteActivoId(c.id);
        if (!c.pedidosLoaded) { asegurarPedidosCliente(c.id); }
        const p = (c.pedidos || []).find((ped, idx) => String(idx + 1) === pKey || ped.id === pKey) || c.pedidos?.[0];
        if (p) setPedidoActivoId(p.id);
      }
      setSubScreen('nueva-orden');
      return;
    }

    const detPedMatch = path.match(/^\/clientes\/([^/]+)\/pedidos\/([^/]+)/);
    if (detPedMatch) {
      const [, cKey, pKey] = detPedMatch;
      const c = clientes.find((cli, idx) => String(idx + 1) === cKey || cli.id === cKey) || clientes[0];
      if (c) {
        setClienteActivoId(c.id);
        if (!c.pedidosLoaded) {
          asegurarPedidosCliente(c.id);
        } else {
          const p = (c.pedidos || []).find((ped, idx) => String(idx + 1) === pKey || ped.id === pKey) || c.pedidos?.[0];
          if (p) {
            setPedidoActivoId(p.id);
            if (!p.detalleLoaded) asegurarDetallePedido(c.id, p.id);
          }
        }
      }
      setSubScreen('detalle-pedido');
      return;
    }

    const pedMatch = path.match(/^\/clientes\/([^/]+)\/pedidos/);
    if (pedMatch) {
      const [, cKey] = pedMatch;
      const c = clientes.find((cli, idx) => String(idx + 1) === cKey || cli.id === cKey) || clientes[0];
      if (c) {
        setClienteActivoId(c.id);
        if (!c.pedidosLoaded) asegurarPedidosCliente(c.id);
      }
      setSubScreen('pedidos');
      return;
    }

    if (path === '/clientes' || path === '/') {
      setSubScreen('clientes');
    }
  }, [location.pathname, clientes]);

  function handleGoTo(targetScreen) {
    setSubScreen(targetScreen);
    if (targetScreen === 'clientes') {
      navigate('/clientes');
    } else if (targetScreen === 'pedidos') {
      navigate(`/clientes/${cIndex}/pedidos`);
    } else if (targetScreen === 'detalle-pedido') {
      navigate(`/clientes/${cIndex}/pedidos/${pIndex}`);
    } else if (targetScreen === 'nueva-orden') {
      navigate(`/clientes/${cIndex}/pedidos/${pIndex}/nueva-orden`);
    }
  }

  async function handleVerPedidos(cid) {
    setClienteActivoId(cid);
    const idx = clientes.findIndex(c => c.id === cid) + 1;
    const targetIdx = idx > 0 ? idx : 1;
    await asegurarPedidosCliente(cid);
    setSubScreen('pedidos');
    navigate(`/clientes/${targetIdx}/pedidos`);
  }

  async function handleVerDetallePedido(pid) {
    setPedidoActivoId(pid);
    const pIdx = (clienteActivo?.pedidos || []).findIndex(p => p.id === pid) + 1;
    const targetPIdx = pIdx > 0 ? pIdx : 1;
    await asegurarDetallePedido(clienteActivoId, pid);
    setSubScreen('detalle-pedido');
    navigate(`/clientes/${cIndex}/pedidos/${targetPIdx}`);
  }

  async function handleCrearCliente(data) {
    try {
      const payload = {
        nombre: data.nombre,
        vendor: data.vendor,
        informacion: data.informacion,
        fechaRegistro: new Date().toISOString().split('T')[0],
      };
      const created = await ClientesService.create(payload);
      if (isApiError(created)) throw new Error(apiErrorMessage(created));
      await fetchClientesData();
    } catch (e) {
      toast.error(e.message || 'No se pudo crear el equipo.');
    }
  }

  async function handleCrearPedidoDesdeCliente(cid) {
    try {
      const created = await PedidosService.create({ clienteId: cid });
      if (isApiError(created)) throw new Error(apiErrorMessage(created));
      const pedido = adaptPedido(created);
      updateCliente(cid, (c) => ({
        ...c,
        totalPedidos: (c.totalPedidos || 0) + 1,
        ultimoPedido: created.fecha,
        pedidos: [pedido, ...c.pedidos],
      }));
      setClienteActivoId(cid);
      setPedidoActivoId(pedido.id);
      setSubScreen('detalle-pedido');
    } catch (e) {
      toast.error(e.message || 'No se pudo crear el pedido.');
    }
  }

  function handlePedirCrearPedido(cid) {
    const targetCid = cid || clienteActivoId;
    const c = clientes.find(client => client.id === targetCid) || clienteActivo;
    if (!c) return;
    setConfirmData({
      title: 'Crear nuevo pedido',
      body: `Se creará un pedido vacío para ${c.nombre}. Podrás agregar órdenes y kits después.`,
      confirmLabel: 'Crear pedido',
      confirmCls: 'bg-[#050314] text-white hover:bg-gray-800',
      icon: 'package',
      iconCls: 'bg-gray-100',
      onConfirm: () => handleCrearPedidoDesdeCliente(c.id)
    });
  }

  function handleCrearPedidoNuevo() {
    if (!clienteActivoId) return;
    handlePedirCrearPedido(clienteActivoId);
  }

  async function handleConfirmarPedido() {
    try {
      const result = await PedidosService.confirmar(pedidoActivo.id);
      if (isApiError(result)) throw new Error(apiErrorMessage(result));
      const updated = adaptPedido(result);
      updatePedido(clienteActivoId, pedidoActivo.id, (p) => ({ ...p, ...updated, ordenes: p.ordenes, kits: p.kits, adjuntos: p.adjuntos }));
      await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
    } catch (e) {
      toast.error(e.message || 'No se pudo confirmar el pedido.');
    }
  }

  async function handleGuardarFechaLimite(fecha) {
    try {
      const result = await PedidosService.actualizarFechaLimite(pedidoActivo.id, fecha);
      if (isApiError(result)) throw new Error(apiErrorMessage(result));
      const updated = adaptPedido(result);
      updatePedido(clienteActivoId, pedidoActivo.id, (p) => ({ ...p, ...updated, ordenes: p.ordenes, kits: p.kits, adjuntos: p.adjuntos }));
    } catch (e) {
      toast.error(e.message || 'No se pudo actualizar la fecha límite.');
    }
  }

  async function handleEliminarPedidoActivo() {
    try {
      const result = await PedidosService.remove(pedidoActivo.id);
      if (isApiError(result)) throw new Error(apiErrorMessage(result));
      updateCliente(clienteActivoId, (c) => ({ ...c, pedidos: c.pedidos.filter(p => p.id !== pedidoActivo.id) }));
      setSubScreen('pedidos');
    } catch (e) {
      toast.error(e.message || 'No se pudo eliminar el pedido.');
    }
  }

  async function handleAdjuntosPedido(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    try {
      for (const file of files) {
        const result = await PedidosService.addAdjunto(pedidoActivo.id, file);
        if (isApiError(result)) throw new Error(apiErrorMessage(result));
      }
      await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
    } catch (e) {
      toast.error(e.message || 'No se pudo subir el archivo.');
    } finally {
      event.target.value = '';
    }
  }

  async function handleQuitarAdjuntoPedido(index) {
    const adjunto = pedidoActivo?.adjuntos?.[index];
    if (!adjunto) return;
    try {
      const result = await PedidosService.removeAdjunto(pedidoActivo.id, adjunto.id);
      if (isApiError(result)) throw new Error(apiErrorMessage(result));
      await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
    } catch (e) {
      toast.error(e.message || 'No se pudo quitar el archivo.');
    }
  }

  async function handleEliminarOrden(ordenId) {
    try {
      const result = await OrdenesService.remove(ordenId);
      if (isApiError(result)) throw new Error(apiErrorMessage(result));
      await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
    } catch (e) {
      toast.error(e.message || 'No se pudo eliminar la orden.');
    }
  }

  async function handleEliminarKit(kitId) {
    try {
      const result = await KitsService.remove(kitId);
      if (isApiError(result)) throw new Error(apiErrorMessage(result));
      await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
    } catch (e) {
      toast.error(e.message || 'No se pudo eliminar el kit.');
    }
  }

  async function handleReutilizarOrden(ordenId, kitId) {
    try {
      const result = await OrdenesService.reutilizar(ordenId, kitId);
      if (isApiError(result)) throw new Error(apiErrorMessage(result));
      await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
      toast.success('Orden duplicada.');
    } catch (e) {
      toast.error(e.message || 'No se pudo reutilizar la orden.');
    }
  }

  async function handleQuitarOrdenDeKit(ordenId, kitId) {
    try {
      const result = await KitsService.quitarOrden(kitId, ordenId);
      if (isApiError(result)) throw new Error(apiErrorMessage(result));
      await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
    } catch (e) {
      toast.error(e.message || 'No se pudo quitar la orden del kit.');
    }
  }

  async function handleGuardarPrendasOrden(ordenId, nuevasClothes) {
    try {
      const payload = buildPrendasPayload(nuevasClothes);
      const result = await OrdenesService.actualizarPrendas(ordenId, payload);
      if (isApiError(result)) throw new Error(apiErrorMessage(result));
      await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
    } catch (e) {
      toast.error(e.message || 'No se pudieron actualizar las prendas.');
    }
  }

  async function handleConfirmarOrden() {
    const payload = buildOrdenPayload({
      pedidoId: pedidoActivo.id,
      kitId: kitDestino,
      disciplina, categoria, tipoSolicitud, tipoDiseno, observaciones,
      areasActivas, clothesData,
    });
    try {
      const created = await OrdenesService.create(payload);
      if (isApiError(created)) throw new Error(apiErrorMessage(created));
      await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
      resetNuevaOrdenForm();
      handleGoTo('detalle-pedido');
    } catch (e) {
      toast.error(e.message || 'No se pudo crear la orden.');
    }
  }

  const managementUser = {
    initials: user?.nombre ? user.nombre.charAt(0).toUpperCase() : 'M',
    role: 'Gestor de Órdenes',
    name: user?.email || 'gestor@uniformespro.com'
  };

  const menuItems = [
    { id: 'clientes', label: 'Gestión de Equipos', icon: UserCircle, path: '/clientes' },
    { id: 'confirmaciones', label: 'Confirmaciones de Material', icon: ClipboardCheck, path: '/confirmaciones' },
    { id: 'incidencias', label: 'Incidencias', icon: AlertTriangle, path: '/incidencias', badge: incidenciasPendientes > 0 ? incidenciasPendientes : null },
  ];

  return (
    <div className="flex h-screen bg-background flex-col md:flex-row">
      <Sidebar
        title="UniformesPro"
        subtitle="Gestión de Órdenes"
        menuItems={menuItems}
        user={managementUser}
        onLogout={() => setIsLogoutModalOpen(true)}
      />

      <main className="flex-1 overflow-y-auto">
        {screen !== 'confirmaciones' && screen !== 'incidencias' && (
          <Topbar
            screen={screen}
            clienteActivo={clienteActivo}
            pedidoActivo={pedidoActivo}
            onGoTo={handleGoTo}
          />
        )}

        {location.pathname === '/confirmaciones' && <ConfirmacionesMaterial />}
        {location.pathname === '/incidencias' && <IncidenciasGestorScreen incidencias={incidencias} />}

        {location.pathname.startsWith('/clientes') && (
          <>
            {screen === 'clientes' && (
              <ClientesScreen
                clientes={clientes}
                loading={dbLoading}
                onVerPedidos={handleVerPedidos}
                onCrearPedidoDesdeCliente={handlePedirCrearPedido}
                onCrearCliente={handleCrearCliente}
              />
            )}

            {screen === 'pedidos' && (
              <PedidosScreen
                clienteActivo={clienteActivo}
                onGoTo={handleGoTo}
                onCrearPedidoNuevo={handleCrearPedidoNuevo}
                onVerDetallePedido={handleVerDetallePedido}
              />
            )}

            {screen === 'detalle-pedido' && (
              <DetallePedidoScreen
                pedidoActivo={pedidoActivo}
                clienteActivo={clienteActivo}
                onGoTo={handleGoTo}
                onVerDetalleOrden={(oid) => { setOrdenDetalleId(oid); setOrdenDetalleVisible(true); }}
                onIniciarNuevaOrden={() => { resetNuevaOrdenForm(); setSubScreen('nueva-orden'); }}
                onAbrirModalKit={() => setKitModalVisible(true)}
                onAbrirModalOrdenesKit={(kid) => { setKitOrdTargetId(kid); setKitOrdModalVisible(true); }}
                onCrearOrdenParaKit={(kid) => { resetNuevaOrdenForm(); setKitDestino(kid); setSubScreen('nueva-orden'); }}
                onEliminarPedidoActivo={handleEliminarPedidoActivo}
                onConfirmarPedido={handleConfirmarPedido}
                onGuardarFechaLimite={handleGuardarFechaLimite}
                onHandleAdjuntosPedido={handleAdjuntosPedido}
                onQuitarAdjunto={(index) => handleQuitarAdjuntoPedido(index)}
                onEliminarOrden={handleEliminarOrden}
                onEliminarKit={handleEliminarKit}
                onReutilizarOrden={handleReutilizarOrden}
                onQuitarOrdenDeKit={handleQuitarOrdenDeKit}
              />
            )}

            {screen === 'nueva-orden' && (
              <NuevaOrdenScreen
                pedidoActivo={pedidoActivo}
                kitDestino={kitDestino}
                substepActual={substepActual}
                maxSubstep={maxSubstep}
                onGoSubstep={(step) => { setSubstepActual(step); if (step > maxSubstep) setMaxSubstep(step); }}
                onGoSubstepNav={(step) => setSubstepActual(step)}
                tipoDiseno={tipoDiseno} setTipoDiseno={setTipoDiseno}
                disciplina={disciplina} setDisciplina={setDisciplina}
                categoria={categoria} setCategoria={setCategoria}
                tipoSolicitud={tipoSolicitud} setTipoSolicitud={setTipoSolicitud}
                observaciones={observaciones} setObservaciones={setObservaciones}
                prendasSeleccionadas={prendasSeleccionadas} setPrendasSeleccionadas={setPrendasSeleccionadas}
                clothesData={clothesData} setClothesData={setClothesData}
                adjuntosData={adjuntosData} setAdjuntosData={setAdjuntosData}
                areasActivas={areasActivas} setAreasActivas={setAreasActivas}
                areasSecuencia={areasSecuencia} setAreasSecuencia={setAreasSecuencia}
                onAbrirModalActividades={(idx) => { setActModalAreaIdx(idx); setActModalVisible(true); }}
                onSalirNuevaOrden={() => handleGoTo('detalle-pedido')}
                onConfirmarOrden={handleConfirmarOrden}
                onGoTo={handleGoTo}
                onShowAlert={(title, body, icon) => setConfirmData({ title, body, icon, hideCancelBtn: true })}
              />
            )}
          </>
        )}

        <ConfirmModal data={confirmData} onClose={() => setConfirmData(null)} />
        <KitModal
          visible={kitModalVisible}
          onClose={() => setKitModalVisible(false)}
          onConfirm={async (nombre) => {
            try {
              const created = await KitsService.create(pedidoActivo.id, { nombre });
              if (isApiError(created)) throw new Error(apiErrorMessage(created));
              await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
            } catch (e) {
              toast.error(e.message || 'No se pudo crear el kit.');
            } finally {
              setKitModalVisible(false);
            }
          }}
        />
        <KitOrdenesModal
          visible={kitOrdModalVisible}
          kitId={kitOrdTargetId}
          pedidoActivo={pedidoActivo}
          onClose={() => setKitOrdModalVisible(false)}
          onConfirmar={async (kid, oids) => {
            try {
              const result = await KitsService.agregarOrdenes(kid, oids);
              if (isApiError(result)) throw new Error(apiErrorMessage(result));
              await cargarDetallePedido(clienteActivoId, pedidoActivo.id);
            } catch (e) {
              toast.error(e.message || 'No se pudieron agregar las órdenes al kit.');
            } finally {
              setKitOrdModalVisible(false);
            }
          }}
        />
        <ActividadesModal
          visible={actModalVisible}
          areaIdx={actModalAreaIdx}
          areasActivas={areasActivas}
          onClose={() => setActModalVisible(false)}
          onConfirmar={(areaIdx, seleccionadas) => {
            setAreasActivas((prev) => prev.map((a, i) => {
              if (i !== areaIdx) return a;
              const existentes = new Set(a.actividades.map((act) => act.nombre));
              const nuevas = seleccionadas
                .filter((act) => !existentes.has(act.nombre))
                .map((act) => ({ nombre: act.nombre, tipo: act.tipo, opciones: act.opciones || [], selectedOptions: [] }));
              return { ...a, actividades: [...a.actividades, ...nuevas] };
            }));
            setActModalVisible(false);
          }}
        />
        <OrdenDetalleModal
          visible={ordenDetalleVisible}
          ordenId={ordenDetalleId}
          pedidoActivo={pedidoActivo}
          onClose={() => setOrdenDetalleVisible(false)}
          onGuardarPrendasOrden={handleGuardarPrendasOrden}
        />
        <LogoutModal
          isOpen={isLogoutModalOpen}
          onClose={() => setIsLogoutModalOpen(false)}
          onConfirm={() => {
            window.history.replaceState(null, '', '/');
            onLogout?.();
          }}
        />
      </main>
    </div>
  );
}
