import ApiGateway from '@/kernel/api/ApiGateway';

/** KitController no tiene un @RequestMapping de clase — las rutas de creación
 *  y listado cuelgan de /pedidos/{pedidoId}/kits, el resto de /kits/{id}. */
const KitsService = {
  getByPedido: (pedidoId) => ApiGateway.doGet(`/pedidos/${pedidoId}/kits`),
  create: (pedidoId, payload) => ApiGateway.doPost(`/pedidos/${pedidoId}/kits`, payload),
  getById: (id) => ApiGateway.doGet(`/kits/${id}`),
  actualizar: (id, payload) => ApiGateway.doPut(`/kits/${id}`, payload),
  agregarOrdenes: (id, ordenIds) => ApiGateway.doPost(`/kits/${id}/ordenes`, { ordenIds }),
  quitarOrden: (id, ordenId) => ApiGateway.doDelete(`/kits/${id}/ordenes/${ordenId}`),
  remove: (id) => ApiGateway.doDelete(`/kits/${id}`),
};

export default KitsService;
