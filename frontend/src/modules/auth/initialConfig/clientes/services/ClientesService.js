import ApiGateway from '@/kernel/api/ApiGateway';

const ENDPOINT = '/clientes';

const ClientesService = {
  getAll: () => ApiGateway.doGet(`${ENDPOINT}?size=100`),
  getPage: ({ page = 0, size = 10, q = '' } = {}) =>
    ApiGateway.doGet(`${ENDPOINT}?${ApiGateway.buildQuery({ page, size, q })}`),
  /** /clientes/resumen (ClienteResumenController): trae totalPedidos/ultimoPedido
   *  ya calculados — /clientes normal no los incluye. Usado por el Gestor de Órdenes. */
  getResumen: ({ page = 0, size = 100, q = '' } = {}) =>
    ApiGateway.doGet(`${ENDPOINT}/resumen?${ApiGateway.buildQuery({ page, size, q })}`),
  getById: (id) => ApiGateway.doGet(`${ENDPOINT}/${id}`),
  create: (payload) => ApiGateway.doPost(ENDPOINT, payload),
  update: (id, payload) => ApiGateway.doPut(`${ENDPOINT}/${id}`, payload),
  remove: (id) => ApiGateway.doDelete(`${ENDPOINT}/${id}`),
  getHistorial: (id, { page = 0, size = 10, q = '' } = {}) =>
    ApiGateway.doGet(`${ENDPOINT}/${id}/historial?${ApiGateway.buildQuery({ page, size, q })}`),
};

export default ClientesService;
