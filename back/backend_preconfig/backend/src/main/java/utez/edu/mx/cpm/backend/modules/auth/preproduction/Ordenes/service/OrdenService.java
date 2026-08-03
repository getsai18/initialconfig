package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.service;

import org.springframework.web.multipart.MultipartFile;
import utez.edu.mx.cpm.backend.kernel.dto.AdjuntoContenidoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenAdjuntoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenPrendaRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.ReutilizarOrdenRequest;

import java.util.List;

public interface OrdenService {

    List<OrdenResponse> findByPedido(String pedidoId);

    OrdenResponse findById(String id);

    OrdenResponse create(OrdenRequest request);

    OrdenResponse actualizarPrendas(String id, List<OrdenPrendaRequest> clothes);

    /** Duplica una orden existente (suelta o dentro de un kit) como punto de partida de una nueva. */
    OrdenResponse reutilizar(String id, ReutilizarOrdenRequest request);

    void delete(String id);

    List<OrdenAdjuntoResponse> listAdjuntos(String ordenId);

    OrdenAdjuntoResponse addAdjunto(String ordenId, MultipartFile file);

    AdjuntoContenidoResponse descargarAdjunto(String ordenId, Long adjuntoId);

    void removeAdjunto(String ordenId, Long adjuntoId);
}
