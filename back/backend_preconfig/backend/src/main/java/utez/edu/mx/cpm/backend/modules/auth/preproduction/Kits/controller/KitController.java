package utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto.AgregarOrdenesKitRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto.KitRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto.KitResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.service.KitService;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class KitController {

    private final KitService kitService;

    @GetMapping("/pedidos/{pedidoId}/kits")
    public List<KitResponse> findByPedido(@PathVariable String pedidoId) {
        return kitService.findByPedido(pedidoId);
    }

    @PostMapping("/pedidos/{pedidoId}/kits")
    @ResponseStatus(HttpStatus.CREATED)
    public KitResponse create(@PathVariable String pedidoId, @Valid @RequestBody KitRequest request) {
        return kitService.create(pedidoId, request);
    }

    @GetMapping("/kits/{id}")
    public KitResponse findById(@PathVariable Long id) {
        return kitService.findById(id);
    }

    @PutMapping("/kits/{id}")
    public KitResponse actualizar(@PathVariable Long id, @Valid @RequestBody KitRequest request) {
        return kitService.actualizar(id, request);
    }

    @PostMapping("/kits/{id}/ordenes")
    public KitResponse agregarOrdenes(@PathVariable Long id, @Valid @RequestBody AgregarOrdenesKitRequest request) {
        return kitService.agregarOrdenes(id, request);
    }

    @DeleteMapping("/kits/{id}/ordenes/{ordenId}")
    public KitResponse quitarOrden(@PathVariable Long id, @PathVariable String ordenId) {
        kitService.quitarOrden(id, ordenId);
        return kitService.findById(id);
    }

    @DeleteMapping("/kits/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        kitService.delete(id);
        return Map.of("deleted", true, "id", id);
    }
}
