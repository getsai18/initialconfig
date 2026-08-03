package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;
import utez.edu.mx.cpm.backend.kernel.dto.AdjuntoContenidoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.ClienteResumenResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.FechaLimiteRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoAdjuntoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoResponse;

import java.util.List;

public interface PedidoService {

    Page<PedidoResponse> findAll(Pageable pageable, String q);

    Page<PedidoResponse> findByCliente(String clienteId, Pageable pageable, String q);

    Page<ClienteResumenResponse> resumenClientes(Pageable pageable, String q);

    PedidoResponse findById(String id);

    PedidoResponse create(PedidoRequest request);

    PedidoResponse actualizarFechaLimite(String id, FechaLimiteRequest request);

    PedidoResponse confirmar(String id);

    PedidoResponse reutilizar(String id);

    void delete(String id);

    List<PedidoAdjuntoResponse> listAdjuntos(String pedidoId);

    PedidoAdjuntoResponse addAdjunto(String pedidoId, MultipartFile file);

    AdjuntoContenidoResponse descargarAdjunto(String pedidoId, Long adjuntoId);

    void removeAdjunto(String pedidoId, Long adjuntoId);
}
