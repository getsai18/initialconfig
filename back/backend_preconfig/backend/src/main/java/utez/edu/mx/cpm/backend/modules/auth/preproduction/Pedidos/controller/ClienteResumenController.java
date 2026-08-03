package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import utez.edu.mx.cpm.backend.kernel.dto.PageResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.ClienteResumenResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.service.PedidoService;

/**
 * Vista del Gestor sobre el catálogo de Clientes (initialConfig): "Equipos"
 * con sus totales de pedido, y el historial de pedidos de un cliente — este
 * último reemplaza el stub de ClienteController.historial() que devolvía
 * lista vacía a la espera de este módulo.
 */
@RestController
@RequestMapping("/clientes")
@RequiredArgsConstructor
public class ClienteResumenController {

    private final PedidoService pedidoService;

    @GetMapping("/resumen")
    public PageResponse<ClienteResumenResponse> resumen(@PageableDefault(size = 20, sort = "nombre") Pageable pageable,
                                                          @RequestParam(required = false) String q) {
        return PageResponse.of(pedidoService.resumenClientes(pageable, q));
    }

    @GetMapping("/{id}/historial")
    public PageResponse<PedidoResponse> historial(@PathVariable String id,
                                                    @PageableDefault(size = 10, sort = "fecha", direction = Sort.Direction.DESC) Pageable pageable,
                                                    @RequestParam(required = false) String q) {
        return PageResponse.of(pedidoService.findByCliente(id, pageable, q));
    }
}
