import ApiGateway from '@/kernel/api/ApiGateway';

const ENDPOINT = '/pedidos';

/** Endpoints reales de PedidoController — sin update() genérico, ese no existe
 *  en el backend: cada acción tiene su propia ruta (fecha-limite/confirmar/reutilizar). */
const PedidosService = {
  getAll: (params = {}) => ApiGateway.doGet(`${ENDPOINT}?${ApiGateway.buildQuery(params)}`),
  getById: (id) => ApiGateway.doGet(`${ENDPOINT}/${id}`),
  create: (payload) => ApiGateway.doPost(ENDPOINT, payload),
  actualizarFechaLimite: (id, fechaLimite) =>
    ApiGateway.doPut(`${ENDPOINT}/${id}/fecha-limite`, { fechaLimite }),
  confirmar: (id) => ApiGateway.doPost(`${ENDPOINT}/${id}/confirmar`),
  reutilizar: (id) => ApiGateway.doPost(`${ENDPOINT}/${id}/reutilizar`),
  remove: (id) => ApiGateway.doDelete(`${ENDPOINT}/${id}`),

  getOrdenes: (id) => ApiGateway.doGet(`${ENDPOINT}/${id}/ordenes`),
  getKits: (id) => ApiGateway.doGet(`${ENDPOINT}/${id}/kits`),

  getAdjuntos: (id) => ApiGateway.doGet(`${ENDPOINT}/${id}/adjuntos`),
  addAdjunto: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return ApiGateway.doUpload(`${ENDPOINT}/${id}/adjuntos`, formData);
  },
  removeAdjunto: (id, adjuntoId) => ApiGateway.doDelete(`${ENDPOINT}/${id}/adjuntos/${adjuntoId}`),
};

export default PedidosService;
