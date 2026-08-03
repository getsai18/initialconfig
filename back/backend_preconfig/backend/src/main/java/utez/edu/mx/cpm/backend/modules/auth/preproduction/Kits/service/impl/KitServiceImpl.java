package utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import utez.edu.mx.cpm.backend.kernel.exceptions.AppException;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.Kit;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.KitRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto.AgregarOrdenesKitRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto.KitRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto.KitResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.service.KitService;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.Orden;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.Pedido;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.PedidoRepository;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class KitServiceImpl implements KitService {

    private final KitRepository kitRepository;
    private final PedidoRepository pedidoRepository;
    private final OrdenRepository ordenRepository;

    @Override
    @Transactional(readOnly = true)
    public List<KitResponse> findByPedido(String pedidoId) {
        requirePedido(pedidoId);
        return kitRepository.findByPedido_IdOrderByIdAsc(pedidoId).stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public KitResponse findById(Long id) {
        return toResponse(findEntity(id));
    }

    @Override
    public KitResponse create(String pedidoId, KitRequest request) {
        Pedido pedido = requirePedido(pedidoId);
        validarPuedeAgregar(pedido);

        String nombre = request == null || request.getNombre() == null || request.getNombre().isBlank()
                ? null : request.getNombre().trim();
        if (nombre == null) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El nombre del kit es requerido.");
        }

        Kit kit = Kit.builder()
                .pedido(pedido)
                .nombre(nombre)
                .fecha(LocalDate.now())
                .status(pedido.isConfirmado() ? Pedido.EN_PRODUCCION : null)
                .build();
        return toResponse(kitRepository.save(kit));
    }

    @Override
    public KitResponse actualizar(Long id, KitRequest request) {
        Kit kit = findEntity(id);
        validarPuedeAgregar(kit.getPedido());

        String nombre = request == null || request.getNombre() == null || request.getNombre().isBlank()
                ? null : request.getNombre().trim();
        if (nombre == null) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El nombre del kit es requerido.");
        }
        kit.setNombre(nombre);
        return toResponse(kitRepository.save(kit));
    }

    @Override
    public KitResponse agregarOrdenes(Long kitId, AgregarOrdenesKitRequest request) {
        Kit kit = findEntity(kitId);
        validarPuedeAgregar(kit.getPedido());

        List<String> ordenIds = request == null ? null : request.getOrdenIds();
        if (ordenIds == null || ordenIds.isEmpty()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Selecciona al menos una orden.");
        }

        for (String ordenId : ordenIds) {
            if (ordenId == null || ordenId.isBlank()) {
                throw new AppException(HttpStatus.BAD_REQUEST, "El identificador de la orden es requerido.");
            }
            Orden orden = ordenRepository.findById(ordenId)
                    .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Orden no encontrada: " + ordenId));
            if (!orden.getPedido().getId().equals(kit.getPedido().getId())) {
                throw new AppException(HttpStatus.BAD_REQUEST, "La orden " + ordenId + " no pertenece a este pedido.");
            }
            // Reasignar la FK basta: automáticamente sale de cualquier otro kit que la tuviera.
            orden.setKit(kit);
            ordenRepository.save(orden);
        }

        return toResponse(kit);
    }

    @Override
    public void quitarOrden(Long kitId, String ordenId) {
        Kit kit = findEntity(kitId);
        if (kit.getPedido().isConfirmado()) {
            throw new AppException(HttpStatus.CONFLICT, "No se puede modificar un kit de un pedido confirmado.");
        }
        Orden orden = ordenRepository.findById(ordenId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Orden no encontrada."));
        if (orden.getKit() == null || !orden.getKit().getId().equals(kit.getId())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "La orden no pertenece a este kit.");
        }
        orden.setKit(null);
        ordenRepository.save(orden);
    }

    @Override
    public void delete(Long id) {
        Kit kit = findEntity(id);
        if (kit.getPedido().isConfirmado()) {
            throw new AppException(HttpStatus.CONFLICT, "No se puede eliminar un kit de un pedido confirmado.");
        }
        if (ordenRepository.countByKit_Id(id) > 0) {
            throw new AppException(HttpStatus.CONFLICT, "Solo se pueden eliminar kits vacíos.");
        }
        kitRepository.delete(kit);
    }

    private void validarPuedeAgregar(Pedido pedido) {
        if (pedido.isCerrado()) {
            throw new AppException(HttpStatus.CONFLICT, "El pedido está cerrado.");
        }
        if (pedido.isVencido()) {
            throw new AppException(HttpStatus.CONFLICT, "La fecha límite venció. No se pueden agregar más kits.");
        }
    }

    private Pedido requirePedido(String pedidoId) {
        if (pedidoId == null || pedidoId.isBlank()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El identificador del pedido es requerido.");
        }
        return pedidoRepository.findById(pedidoId.trim())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Pedido no encontrado."));
    }

    private Kit findEntity(Long id) {
        if (id == null) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El identificador del kit es requerido.");
        }
        return kitRepository.findById(id)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Kit no encontrado."));
    }

    private KitResponse toResponse(Kit kit) {
        List<String> ordenIds = ordenRepository.findByKit_IdOrderByIdAsc(kit.getId()).stream()
                .map(Orden::getId)
                .toList();
        return KitResponse.builder()
                .id(kit.getId())
                .pedidoId(kit.getPedido().getId())
                .nombre(kit.getNombre())
                .fecha(kit.getFecha())
                .status(kit.getStatus())
                .ordenIds(ordenIds)
                .build();
    }
}
