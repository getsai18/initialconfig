import { useState, useEffect, useRef } from 'react';
import { Sidebar } from '@/layouts/Sidebar';
import { Pagination } from '@/kernel/components/Pagination';
import LogoutModal from '@/kernel/components/LogoutModal';
import ConfirmModal from '@/modules/auth/preConfig/shared/components/ConfirmModal';
import PedidoDetalleClienteModal from '../components/PedidoDetalleClienteModal';
import { categoriaDe, categoriaLabel, categoriaBadgeCls, calcDiasEntrega, puedeValidarPedido } from '../utils/categoria';
import { contarActividadesConfirmadas } from '../utils/progreso';
import { ClipboardList, Clock, PackageCheck, CheckCircle2, Search, X, ShieldCheck } from 'lucide-react';
import ClientesService from '@/modules/auth/initialConfig/clientes/services/ClientesService';
async function getDoc(key, fallback = []) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    return fallback;
  }
}

async function setDoc(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn('localStorage error:', e);
  }
}

const PAGE_SIZE = 9;

const TABS = [
  { id: 'en_proceso', label: 'En proceso', icon: Clock, cls: 'text-blue-700 border-blue-100 bg-blue-50/60', clsActivo: 'text-blue-700 bg-blue-50 border-blue-300' },
  { id: 'listo', label: 'Listos para entregar', icon: PackageCheck, cls: 'text-amber-700 border-amber-100 bg-amber-50/60', clsActivo: 'text-amber-700 bg-amber-50 border-amber-300' },
  { id: 'entregado', label: 'Entregados', icon: CheckCircle2, cls: 'text-green-700 border-green-100 bg-green-50/60', clsActivo: 'text-green-700 bg-green-50 border-green-300' },
];

export default function AtencionCliente({ onLogout }) {
  const [pedidos, setPedidos] = useState([]);
  const [validacionesClientes, setValidacionesClientes] = useState([]);
  const [entregasClientes, setEntregasClientes] = useState([]);
  const [entregasProduccion, setEntregasProduccion] = useState([]);
  const [finalizacionesProduccion, setFinalizacionesProduccion] = useState([]);
  const loadedRef = useRef(false);
  const pedidosRef = useRef(pedidos);
  const validacionesClientesRef = useRef(validacionesClientes);
  const entregasClientesRef = useRef(entregasClientes);
  const entregasProduccionRef = useRef(entregasProduccion);
  const finalizacionesProduccionRef = useRef(finalizacionesProduccion);

  useEffect(() => { pedidosRef.current = pedidos; }, [pedidos]);
  useEffect(() => { validacionesClientesRef.current = validacionesClientes; }, [validacionesClientes]);
  useEffect(() => { entregasClientesRef.current = entregasClientes; }, [entregasClientes]);
  useEffect(() => { entregasProduccionRef.current = entregasProduccion; }, [entregasProduccion]);
  useEffect(() => { finalizacionesProduccionRef.current = finalizacionesProduccion; }, [finalizacionesProduccion]);

  const [detallePedido, setDetallePedido] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const [filtroEquipo, setFiltroEquipo] = useState('');
  const [tabActivo, setTabActivo] = useState('en_proceso');
  const [page, setPage] = useState(1);

  useEffect(() => {
    Promise.all([
      getDoc('cp_v5_pedidos', []),
      getDoc('cp_v5_validaciones_clientes', []),
      getDoc('cp_v5_entregas_clientes', []),
      getDoc('cp_v5_entregas', []),
      getDoc('cp_v5_finalizaciones', []),
    ]).then(([savedPedidos, savedValidaciones, savedEntregasClientes, savedEntregasProduccion, savedFinalizacionesProduccion]) => {
      loadedRef.current = true;
      setPedidos(savedPedidos || []);
      setValidacionesClientes(savedValidaciones || []);
      setEntregasClientes(savedEntregasClientes || []);
      setEntregasProduccion(savedEntregasProduccion || []);
      setFinalizacionesProduccion(savedFinalizacionesProduccion || []);

      // Conexión adicional con Backend
      ClientesService.getAll()
        .then((clientsFromBack) => {
          if (clientsFromBack && clientsFromBack.length > 0) {
            const backendPedidos = clientsFromBack.flatMap((c) => (c.pedidos || []).map((p) => ({ ...p, equipo: c.nombre })));
            if (backendPedidos.length > 0) {
              setPedidos((prev) => (prev.length === 0 ? backendPedidos : prev));
            }
          }
        })
        .catch(console.warn);
    });
  }, []);

  useEffect(() => {
    if (loadedRef.current) setDoc('cp_v5_validaciones_clientes', validacionesClientes).catch(console.warn);
  }, [validacionesClientes]);

  useEffect(() => {
    if (loadedRef.current) setDoc('cp_v5_entregas_clientes', entregasClientes).catch(console.warn);
  }, [entregasClientes]);

  useEffect(() => {
    if (!db || typeof db.changes !== 'function') return;
    const feed = db.changes({ live: true, since: 'now', include_docs: true })
      .on('change', (change) => {
        if (change.id === 'cp_v5_pedidos' && change.doc?.data) {
          const incoming = JSON.stringify(change.doc.data);
          if (incoming !== JSON.stringify(pedidosRef.current)) setPedidos(change.doc.data);
        }
        if (change.id === 'cp_v5_validaciones_clientes' && change.doc?.data) {
          const incoming = JSON.stringify(change.doc.data);
          if (incoming !== JSON.stringify(validacionesClientesRef.current)) setValidacionesClientes(change.doc.data);
        }
        if (change.id === 'cp_v5_entregas_clientes' && change.doc?.data) {
          const incoming = JSON.stringify(change.doc.data);
          if (incoming !== JSON.stringify(entregasClientesRef.current)) setEntregasClientes(change.doc.data);
        }
        if (change.id === 'cp_v5_entregas' && change.doc?.data) {
          const incoming = JSON.stringify(change.doc.data);
          if (incoming !== JSON.stringify(entregasProduccionRef.current)) setEntregasProduccion(change.doc.data);
        }
        if (change.id === 'cp_v5_finalizaciones' && change.doc?.data) {
          const incoming = JSON.stringify(change.doc.data);
          if (incoming !== JSON.stringify(finalizacionesProduccionRef.current)) setFinalizacionesProduccion(change.doc.data);
        }
      });
    return () => feed.cancel();
  }, []);

  useEffect(() => {
    if (!detallePedido) return;
    const actualizado = pedidos.find((p) => p.id === detallePedido.id);
    setDetallePedido(actualizado ?? null);
  }, [pedidos]);

  useEffect(() => { setPage(1); }, [tabActivo, filtroEquipo]);

  const pedidosConfirmados = pedidos.filter((p) => p.confirmado !== false);

  const hayFiltrosActivos = !!filtroEquipo.trim();
  const pedidosFiltrados = pedidosConfirmados.filter((p) => {
    return !filtroEquipo.trim() || (p.equipo || p.nombre || '').toLowerCase().includes(filtroEquipo.trim().toLowerCase());
  });

  const conteos = { en_proceso: 0, listo: 0, entregado: 0 };
  const pedidosPorCategoria = { en_proceso: [], listo: [], entregado: [] };

  pedidosFiltrados.forEach((p) => {
    const yaValidado = validacionesClientes.some((v) => v.pedidoId === p.id);
    const yaEntregado = entregasClientes.some((e) => e.pedidoId === p.id);

    let cat = 'en_proceso';
    if (yaEntregado) {
      cat = 'entregado';
    } else if (yaValidado) {
      cat = 'listo';
    } else {
      cat = 'en_proceso';
    }

    conteos[cat]++;
    pedidosPorCategoria[cat].push(p);
  });

  const pedidosTab = pedidosPorCategoria[tabActivo];
  const totalPages = Math.max(1, Math.ceil(pedidosTab.length / PAGE_SIZE));
  const pedidosPagina = pedidosTab.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function limpiarFiltros() {
    setFiltroEquipo('');
  }

  function handleValidarPedido(pedido) {
    setConfirmModal({
      title: 'Validar pedido',
      body: `Confirma que el pedido ${pedido.id} (${pedido.equipo || pedido.nombre}) está completo y listo para entregar al cliente.`,
      confirmLabel: 'Confirmar validación',
      confirmCls: 'bg-blue-600 hover:bg-blue-700 text-white',
      icon: 'check-circle',
      iconCls: 'bg-blue-100',
      onConfirm: () => {
        setValidacionesClientes((prev) => {
          if (prev.some((v) => v.pedidoId === pedido.id)) return prev;
          return [...prev, {
            id: `VALC-${Date.now()}`,
            pedidoId: pedido.id,
            equipo: pedido.equipo || pedido.nombre,
            responsable: 'Atención a Clientes',
            fecha: new Date().toISOString().slice(0, 10),
            timestamp: Date.now(),
          }];
        });

        setPedidos((prevPedidos) => {
          const nuevosPedidos = prevPedidos.map((p) => {
            if (p.id !== pedido.id) return p;
            return {
              ...p,
              validadoAtencion: true,
              notificadoFin: false
            };
          });
          setDoc('cp_v5_pedidos', nuevosPedidos).catch(console.warn);
          return nuevosPedidos;
        });
      },
    });
  }

  function handleMarcarEntregado(pedido) {
    setConfirmModal({
      title: 'Marcar pedido como entregado',
      body: `Confirma que el pedido ${pedido.id} (${pedido.equipo || pedido.nombre}) fue entregado al cliente. Esta acción no se puede deshacer desde esta vista.`,
      confirmLabel: 'Confirmar entrega',
      confirmCls: 'bg-green-600 hover:bg-green-700 text-white',
      icon: 'check-circle',
      iconCls: 'bg-green-100',
      onConfirm: () => {
        setEntregasClientes((prev) => {
          if (prev.some((e) => e.pedidoId === pedido.id)) return prev;
          return [...prev, {
            id: `ENTC-${Date.now()}`,
            pedidoId: pedido.id,
            equipo: pedido.equipo || pedido.nombre,
            responsable: 'Atención a Clientes',
            fecha: new Date().toISOString().slice(0, 10),
            timestamp: Date.now(),
          }];
        });
      },
    });
  }

  const menuItems = [
    { id: 'pedidos', label: 'Pedidos', icon: ClipboardList, path: '#' },
  ];

  return (
    <div className="flex h-screen bg-background flex-col md:flex-row">
      <Sidebar
        title="UniformesPro"
        subtitle="Atención a Clientes"
        menuItems={menuItems}
        user={{ initials: 'AC', role: 'Atención a Clientes', name: 'Portal Clientes' }}
        activeId="pedidos"
        onItemClick={() => {}}
        onLogout={() => setIsLogoutModalOpen(true)}
      />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mb-6">
          <h1 className="font-bold text-2xl">Pedidos</h1>
          <p className="text-sm text-muted-foreground mt-1">Vista general de todos los pedidos confirmados</p>
        </div>

        {pedidosConfirmados.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={filtroEquipo}
                onChange={(e) => setFiltroEquipo(e.target.value)}
                placeholder="Buscar por equipo…"
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-input-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            {hayFiltrosActivos && (
              <button
                onClick={limpiarFiltros}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Limpiar filtros
              </button>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          {TABS.map((tab) => {
            const activo = tabActivo === tab.id;
            const Icon = tab.icon;

            const alertasPendientes = tab.id === 'en_proceso'
              ? pedidosPorCategoria.en_proceso.filter((p) => puedeValidarPedido(p) && !validacionesClientes.some((v) => v.pedidoId === p.id)).length
              : 0;

            return (
              <button
                key={tab.id}
                onClick={() => setTabActivo(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors relative ${activo ? tab.clsActivo : `${tab.cls} hover:bg-white`}`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {alertasPendientes > 0 && (
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white animate-pulse shadow-md">
                    {alertasPendientes}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {pedidosConfirmados.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <ClipboardList className="w-10 h-10 mx-auto mb-3" />
            <div className="text-sm">Aún no hay pedidos confirmados para mostrar</div>
          </div>
        ) : pedidosTab.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Search className="w-10 h-10 mx-auto mb-3" />
            <div className="text-sm">
              {hayFiltrosActivos ? 'Ningún pedido coincide con el filtro en esta categoría' : 'No hay pedidos en esta categoría'}
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {pedidosPagina.map((pedido) => (
                <PedidoCard
                  key={pedido.id}
                  pedido={pedido}
                  categoria={tabActivo}
                  onClick={() => setDetallePedido(pedido)}
                  accionValidar={tabActivo === 'en_proceso' && puedeValidarPedido(pedido)}
                  onValidar={handleValidarPedido}
                  accionEntregar={tabActivo === 'listo'}
                  onEntregar={handleMarcarEntregado}
                />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onPage={setPage} totalItems={pedidosTab.length} pageSize={PAGE_SIZE} />
          </>
        )}
      </main>

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={() => onLogout?.()}
      />
      <ConfirmModal data={confirmModal} onClose={() => setConfirmModal(null)} />
      {detallePedido && (() => {
        const yaValidado = validacionesClientes.some((v) => v.pedidoId === detallePedido.id);
        const yaEntregado = entregasClientes.some((e) => e.pedidoId === detallePedido.id);
        const categoriaModal = yaEntregado ? 'entregado' : (yaValidado ? 'listo' : 'en_proceso');

        return (
          <PedidoDetalleClienteModal
            pedido={detallePedido}
            categoria={categoriaModal}
            onClose={() => setDetallePedido(null)}
            onValidar={handleValidarPedido}
            onEntregar={handleMarcarEntregado}
            entregas={entregasProduccion}
            finalizaciones={finalizacionesProduccion}
          />
        );
      })()}
    </div>
  );
}

function PedidoCard({ pedido, categoria, onClick, accionValidar, onValidar, accionEntregar, onEntregar }) {
  const ordenes = pedido.ordenes || [];
  const totalOrdenes = ordenes.length;
  const totalKits = new Set(ordenes.map((o) => o.kitId).filter(Boolean)).size;
  const days = calcDiasEntrega(pedido.entrega);
  const urgente = days <= 2;
  const mostrarUrgencia = accionValidar || accionEntregar;

  const progreso = pedido.progreso ?? 0;

  const detalles = [
    pedido.disciplina,
    `Entrega: ${pedido.entrega || '—'}`,
    `${totalOrdenes} orden${totalOrdenes !== 1 ? 'es' : ''}`,
    totalKits > 0 ? `${totalKits} kit${totalKits !== 1 ? 's' : ''}` : null,
  ].filter(Boolean);

  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="font-mono text-xs text-gray-400">{pedido.id}</span>
        {categoria && (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${categoriaBadgeCls(categoria)}`}>
            {categoriaLabel(categoria)}
          </span>
        )}
      </div>

      <div className="text-base font-bold text-gray-900 truncate mb-1.5" title={pedido.equipo || pedido.nombre}>
        {pedido.equipo || pedido.nombre}
      </div>

      <div className="text-xs text-gray-500 mb-3 truncate">
        {detalles.join(' · ')}
        {mostrarUrgencia && (
          <span className={`ml-1 font-medium ${urgente ? 'text-red-600' : 'text-gray-400'}`}>
            {' · '}{days === 0 ? 'Hoy' : days < 0 ? 'Vencido' : `${days} días`}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
        <span>Progreso</span>
        <span className="font-semibold text-gray-500">{progreso}%</span>
      </div>
      <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${progreso}%` }} />
      </div>

      {accionValidar && (
        <button
          onClick={(e) => { e.stopPropagation(); onValidar(pedido); }}
          className="w-full mt-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Validar
        </button>
      )}

      {accionEntregar && (
        <button
          onClick={(e) => { e.stopPropagation(); onEntregar(pedido); }}
          className="w-full mt-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Marcar como entregado
        </button>
      )}
    </div>
  );
}
