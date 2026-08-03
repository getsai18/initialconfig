package utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.service;

import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto.AgregarOrdenesKitRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto.KitRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto.KitResponse;

import java.util.List;

public interface KitService {

    List<KitResponse> findByPedido(String pedidoId);

    KitResponse findById(Long id);

    KitResponse create(String pedidoId, KitRequest request);

    KitResponse actualizar(Long id, KitRequest request);

    KitResponse agregarOrdenes(Long kitId, AgregarOrdenesKitRequest request);

    void quitarOrden(Long kitId, String ordenId);

    void delete(Long id);
}
