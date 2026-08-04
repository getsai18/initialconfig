package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import utez.edu.mx.cpm.backend.kernel.dto.AdjuntoContenidoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenAdjuntoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenPrendaRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.ReutilizarOrdenRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.service.OrdenService;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class OrdenController {

    private final OrdenService ordenService;

    @GetMapping("/pedidos/{pedidoId}/ordenes")
    public List<OrdenResponse> findByPedido(@PathVariable String pedidoId) {
        return ordenService.findByPedido(pedidoId);
    }

    @GetMapping("/ordenes/{id}")
    public OrdenResponse findById(@PathVariable String id) {
        return ordenService.findById(id);
    }

    @PostMapping("/ordenes")
    @ResponseStatus(HttpStatus.CREATED)
    public OrdenResponse create(@Valid @RequestBody OrdenRequest request) {
        return ordenService.create(request);
    }

    @PutMapping("/ordenes/{id}/prendas")
    public OrdenResponse actualizarPrendas(@PathVariable String id, @RequestBody List<OrdenPrendaRequest> clothes) {
        return ordenService.actualizarPrendas(id, clothes);
    }

    @PostMapping("/ordenes/{id}/reutilizar")
    @ResponseStatus(HttpStatus.CREATED)
    public OrdenResponse reutilizar(@PathVariable String id, @RequestBody(required = false) ReutilizarOrdenRequest request) {
        return ordenService.reutilizar(id, request);
    }

    @DeleteMapping("/ordenes/{id}")
    public Map<String, Object> delete(@PathVariable String id) {
        ordenService.delete(id);
        return Map.of("deleted", true, "id", id);
    }

    @GetMapping("/ordenes/{id}/adjuntos")
    public List<OrdenAdjuntoResponse> listAdjuntos(@PathVariable String id) {
        return ordenService.listAdjuntos(id);
    }

    @PostMapping(value = "/ordenes/{id}/adjuntos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public OrdenAdjuntoResponse addAdjunto(@PathVariable String id, @RequestParam("file") MultipartFile file) {
        return ordenService.addAdjunto(id, file);
    }

    @GetMapping("/ordenes/{id}/adjuntos/{adjuntoId}")
    public ResponseEntity<byte[]> descargarAdjunto(@PathVariable String id, @PathVariable Long adjuntoId) {
        AdjuntoContenidoResponse adjunto = ordenService.descargarAdjunto(id, adjuntoId);
        MediaType mediaType = adjunto.getContentType() != null
                ? MediaType.parseMediaType(adjunto.getContentType())
                : MediaType.APPLICATION_OCTET_STREAM;
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + adjunto.getNombre() + "\"")
                .body(adjunto.getContenido());
    }

    @DeleteMapping("/ordenes/{id}/adjuntos/{adjuntoId}")
    public Map<String, Object> removeAdjunto(@PathVariable String id, @PathVariable Long adjuntoId) {
        ordenService.removeAdjunto(id, adjuntoId);
        return Map.of("deleted", true, "id", adjuntoId);
    }
}
