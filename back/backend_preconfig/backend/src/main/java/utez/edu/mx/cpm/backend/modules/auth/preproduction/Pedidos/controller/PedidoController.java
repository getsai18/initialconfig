package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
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
import utez.edu.mx.cpm.backend.kernel.dto.PageResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.FechaLimiteRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoAdjuntoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.service.PedidoService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    @GetMapping
    public PageResponse<PedidoResponse> findAll(@PageableDefault(size = 20, sort = "fechaCreacion") Pageable pageable,
                                                 @RequestParam(required = false) String q) {
        return PageResponse.of(pedidoService.findAll(pageable, q));
    }

    @GetMapping("/{id}")
    public PedidoResponse findById(@PathVariable String id) {
        return pedidoService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse create(@Valid @RequestBody PedidoRequest request) {
        return pedidoService.create(request);
    }

    @PutMapping("/{id}/fecha-limite")
    public PedidoResponse actualizarFechaLimite(@PathVariable String id, @RequestBody FechaLimiteRequest request) {
        return pedidoService.actualizarFechaLimite(id, request);
    }

    @PostMapping("/{id}/confirmar")
    public PedidoResponse confirmar(@PathVariable String id) {
        return pedidoService.confirmar(id);
    }

    @PostMapping("/{id}/reutilizar")
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse reutilizar(@PathVariable String id) {
        return pedidoService.reutilizar(id);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable String id) {
        pedidoService.delete(id);
        return Map.of("deleted", true, "id", id);
    }

    @GetMapping("/{id}/adjuntos")
    public List<PedidoAdjuntoResponse> listAdjuntos(@PathVariable String id) {
        return pedidoService.listAdjuntos(id);
    }

    @PostMapping(value = "/{id}/adjuntos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoAdjuntoResponse addAdjunto(@PathVariable String id, @RequestParam("file") MultipartFile file) {
        return pedidoService.addAdjunto(id, file);
    }

    @GetMapping("/{id}/adjuntos/{adjuntoId}")
    public ResponseEntity<byte[]> descargarAdjunto(@PathVariable String id, @PathVariable Long adjuntoId) {
        AdjuntoContenidoResponse adjunto = pedidoService.descargarAdjunto(id, adjuntoId);
        MediaType mediaType = adjunto.getContentType() != null
                ? MediaType.parseMediaType(adjunto.getContentType())
                : MediaType.APPLICATION_OCTET_STREAM;
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + adjunto.getNombre() + "\"")
                .body(adjunto.getContenido());
    }

    @DeleteMapping("/{id}/adjuntos/{adjuntoId}")
    public Map<String, Object> removeAdjunto(@PathVariable String id, @PathVariable Long adjuntoId) {
        pedidoService.removeAdjunto(id, adjuntoId);
        return Map.of("deleted", true, "id", adjuntoId);
    }
}
