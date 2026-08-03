import { esOrdenConfirmada, calcularPctMostrado } from './progreso';

export function produccionCompleta(pedido) {
  const ordenes = pedido?.ordenes || [];
  return ordenes.length > 0 && ordenes.every((o) => o.estado === 'Completado' || o.status === 'Completado');
}

export function puedeValidarPedido(pedido) {
  if (!pedido) return false;
  return pedido.notificadoFin === true && (pedido.progreso ?? 0) === 100;
}

export function categoriaDe(pedido, validacionesClientes = [], entregasClientes = []) {
  if (!pedido) return 'en_proceso';
  const yaEntregado = (entregasClientes || []).some((e) => e.pedidoId === pedido.id);
  if (yaEntregado) return 'entregado';
  const yaValidado = (validacionesClientes || []).some((v) => v.pedidoId === pedido.id);
  return yaValidado ? 'listo' : 'en_proceso';
}

export function categoriaLabel(categoria) {
  if (categoria === 'listo') return 'Listo para entregar';
  if (categoria === 'entregado') return 'Entregado';
  return 'En proceso';
}

export function categoriaBadgeCls(categoria) {
  if (categoria === 'listo') return 'bg-amber-50 text-amber-700 border border-amber-200';
  if (categoria === 'entregado') return 'bg-green-50 text-green-700 border border-green-200';
  return 'bg-blue-50 text-blue-700 border border-blue-100';
}

export function calcDiasEntrega(entrega) {
  if (!entrega) return 999;
  return Math.ceil((new Date(entrega).getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000);
}

export function agruparOrdenesPorKit(
  ordenes = [],
  entregas = [],
  finalizaciones = []
) {
  const kits = {};
  const sueltas = [];
  (ordenes || []).forEach((o) => {
    if (o.kitId) {
      if (!kits[o.kitId]) kits[o.kitId] = { kitId: o.kitId, kitNombre: o.kitNombre || o.kitId, ordenes: [], pct: 0 };
      kits[o.kitId].ordenes.push(o);
    } else {
      sueltas.push(o);
    }
  });
  Object.values(kits).forEach((k) => {
    let done = 0;
    let total = 0;
    let todasConfirmadas = true;
    k.ordenes.forEach((o) => {
      const acts = o.actividades || [];
      done += acts.filter((a) => a.completada).length;
      total += acts.length;
      if (acts.length > 0 && !esOrdenConfirmada(o, entregas, finalizaciones)) todasConfirmadas = false;
    });
    k.pct = calcularPctMostrado(done, total, todasConfirmadas);
  });
  return { kits: Object.values(kits), sueltas };
}
