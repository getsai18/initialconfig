import { useState } from 'react';
import { X, CheckCircle2, Circle, Package, ShieldCheck, ChevronDown, ChevronRight, Ruler } from 'lucide-react';
import { displayStatus, statusBadgeCls } from '@/modules/auth/preConfig/utils/helpers';
import AdjuntoItem from '@/modules/auth/preConfig/orders/components/AdjuntoItem';
import { categoriaLabel, categoriaBadgeCls, agruparOrdenesPorKit, puedeValidarPedido } from '../utils/categoria';
import { getAreaSequence, esOrdenConfirmada, calcularPctMostrado } from '../utils/progreso';

function agruparActividadesPorArea(orden) {
  const actividades = orden.actividades || [];
  const areaSeq = getAreaSequence(orden);
  const grupos = [];
  areaSeq.forEach((area) => {
    const actsArea = actividades.filter((a) => a.area === area);
    if (actsArea.length > 0) grupos.push({ area, actividades: actsArea });
  });
  const vistas = new Set(areaSeq);
  const extra = [...new Set(actividades.filter((a) => !vistas.has(a.area)).map((a) => a.area))];
  extra.forEach((area) => {
    grupos.push({ area, actividades: actividades.filter((a) => a.area === area) });
  });
  return grupos;
}

function AreaChipGroup({ area, actividades }) {
  const done = actividades.filter((a) => a.completada).length;
  return (
    <div className="bg-gray-50 border border-gray-100 rounded-lg p-2">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wide text-gray-500">{area}</span>
        <span className="text-[11px] text-gray-400">{done}/{actividades.length}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {actividades.map((act, idx) => {
          const completada = !!act.completada;
          return (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs border bg-white border-gray-200 text-gray-500"
            >
              {completada ? (
                <CheckCircle2 className="w-3 h-3 shrink-0 text-green-500" />
              ) : (
                <Circle className="w-3 h-3 text-gray-300 shrink-0" />
              )}
              {act.nombre}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function TallasDetalle({ clothes = [] }) {
  const grupos = { hombre: [], mujer: [], niño: [] };
  clothes.forEach((c) => { if (grupos[c.conf?.type]) grupos[c.conf.type].push(c); });
  const entries = [['Hombre', 'hombre'], ['Mujer', 'mujer'], ['Niño', 'niño']];
  const hayContenido = entries.some(([, key]) => grupos[key].length > 0);

  if (!hayContenido) {
    return <div className="text-xs text-gray-400 text-center py-1">Sin detalle de tallas</div>;
  }

  return (
    <>
      {entries.map(([label, key]) => {
        const items = grupos[key];
        if (!items.length) return null;
        return (
          <div key={key} className="mb-3 last:mb-0">
            <div className="cloth-group-title text-center mb-2">{label}</div>
            <div className="cloth-resumen-grid flex flex-wrap justify-center gap-3">
              {items.map((c) => (
                <div key={c.id} className="cloth-resumen-card">
                  <div className="cloth-resumen-qty">{c.conf?.tot}</div>
                  <div className="cloth-resumen-detail text-center">
                    <div className="cloth-resumen-name">{c.name}</div>
                    <div className="cloth-resumen-talla">{c.conf?.size}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}

function OrdenCard({ orden, entregas = [], finalizaciones = [] }) {
  const [open, setOpen] = useState(false);
  const [verTallas, setVerTallas] = useState(false);
  const stCls = statusBadgeCls(orden.estado || orden.status);
  const actividades = orden.actividades || [];
  const adjuntos = orden.adjuntos || [];
  const prendas = orden.prendas || [];
  const clothes = orden.clothes || [];

  const done = actividades.filter((a) => a.completada).length;
  const total = actividades.length;
  const confirmada = total > 0 && esOrdenConfirmada(orden, entregas, finalizaciones);
  const pct = calcularPctMostrado(done, total, confirmada);
  const areasAgrupadas = agruparActividadesPorArea(orden);

  return (
    <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 p-3 text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          {open ? (
            <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
          )}
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
            {orden.code && (
              <span className="inline-flex items-center font-mono text-[10px] font-semibold tracking-wide text-gray-600 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded shrink-0">
                {orden.code}
              </span>
            )}
            {prendas.length > 0 && (
              <span className="text-xs text-gray-600 font-medium truncate">
                {prendas.length} prenda{prendas.length !== 1 ? 's' : ''}
                {!open ? (
                  <span className="text-gray-400 font-normal">
                    {` • ${prendas.join(', ')}`}
                  </span>
                ) : ''}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {total > 0 && <span className="text-xs font-semibold text-gray-500">{pct}%</span>}
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${stCls}`}>
            {displayStatus(orden.estado || orden.status)}
          </span>
        </div>
      </button>

      {open && (
        <div className="px-3 pb-3 pt-3 border-t border-gray-100 space-y-3">
          {prendas.length > 0 && (
            <div className="flex flex-wrap gap-1.5 text-xs">
              {prendas.map((prenda, idx) => (
                <span key={idx} className="px-2 py-0.5 bg-gray-50 border border-gray-100 text-gray-600 rounded">{prenda}</span>
              ))}
            </div>
          )}

          {clothes.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() => setVerTallas((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-300 shadow-sm transition-all"
              >
                <Ruler className="w-3.5 h-3.5" />
                {verTallas ? 'Ocultar detalle de tallas' : 'Ver detalle de tallas'}
                {verTallas ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              </button>

              {verTallas && (
                <div className="mt-2 bg-gray-50 border border-gray-100 rounded-lg p-3">
                  <TallasDetalle clothes={clothes} />
                </div>
              )}
            </div>
          )}

          {areasAgrupadas.length > 0 && (
            <div className="space-y-2">
              {areasAgrupadas.map((grupo) => (
                <AreaChipGroup key={grupo.area} area={grupo.area} actividades={grupo.actividades} />
              ))}
            </div>
          )}

          {adjuntos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {adjuntos.map((adj, idx) => (
                <AdjuntoItem
                  key={adj.id || idx}
                  adjunto={adj}
                  index={idx}
                  scope="atencion-cliente-readonly"
                  onQuitar={() => { }}
                  readonly
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function KitGroupCard({ kit, entregas = [], finalizaciones = [] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-200 border-l-4 border-l-slate-400 bg-slate-50 rounded-xl overflow-hidden shadow-2xs">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 px-3.5 py-3 text-left hover:bg-slate-100/80 transition-colors"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-700 min-w-0">
          {open ? (
            <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0 text-slate-400" />
          )}
          <Package className="w-4 h-4 shrink-0 text-slate-500" />
          <span className="truncate">Kit: {kit.kitNombre}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-slate-500 hidden sm:inline">{kit.ordenes.length} orden{kit.ordenes.length !== 1 ? 'es' : ''}</span>
          <span className="text-xs font-medium text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200 shadow-2xs">
            {kit.pct}% completado
          </span>
        </div>
      </button>

      {open && (
        <div className="p-3 pt-1 space-y-2">
          {kit.ordenes.map((orden) => (
            <OrdenCard key={orden.id} orden={orden} entregas={entregas} finalizaciones={finalizaciones} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function PedidoDetalleClienteModal({ pedido, categoria, onClose, onEntregar, onValidar, entregas = [], finalizaciones = [] }) {
  if (!pedido) return null;
  const ordenes = pedido.ordenes || [];
  const { kits, sueltas } = agruparOrdenesPorKit(ordenes, entregas, finalizaciones);
  const puedeValidar = categoria === 'en_proceso' && puedeValidarPedido(pedido);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 modal-overlay visible"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-box bg-white border border-gray-200 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-xs font-semibold text-gray-400">{pedido.id}</span>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${categoriaBadgeCls(categoria)}`}>
                  {categoriaLabel(categoria)}
                </span>
              </div>
              <h2 className="text-base font-bold text-gray-900 break-words mb-1.5 pr-2">
                {pedido.equipo || pedido.nombre} 
                {pedido.representante && (
                  <span className="text-gray-500 font-medium text-sm sm:text-base ml-2 inline-block">
                    — {pedido.representante}
                  </span>
                )}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mb-5 text-xs">
            <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg">Entrega: {pedido.entrega || '—'}</span>
            <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg">{ordenes.length} orden{ordenes.length !== 1 ? 'es' : ''}</span>
            <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg">{pedido.progreso ?? 0}% completado</span>
          </div>

          <div className="space-y-3">
            {kits.map((kit) => (
              <KitGroupCard key={kit.kitId} kit={kit} entregas={entregas} finalizaciones={finalizaciones} />
            ))}
            {sueltas.map((orden) => <OrdenCard key={orden.id} orden={orden} entregas={entregas} finalizaciones={finalizaciones} />)}
          </div>

          {puedeValidar && onValidar && (
            <div className="flex justify-end mt-5 pt-4 border-t border-gray-100">
              <button
                onClick={() => { onClose(); onValidar(pedido); }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                Validar
              </button>
            </div>
          )}

          {categoria === 'listo' && onEntregar && (
            <div className="flex justify-end mt-5 pt-4 border-t border-gray-100">
              <button
                onClick={() => { onClose(); onEntregar(pedido); }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                Marcar como entregado
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
