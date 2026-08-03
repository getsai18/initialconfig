package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import utez.edu.mx.cpm.backend.kernel.dto.AdjuntoContenidoResponse;
import utez.edu.mx.cpm.backend.kernel.exceptions.AppException;
import utez.edu.mx.cpm.backend.modules.auth.initialConfig.ActividadesCatalogo.ActividadCatalogo;
import utez.edu.mx.cpm.backend.modules.auth.initialConfig.ActividadesCatalogo.ActividadCatalogoRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.AdjuntoValidator;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.CodigoOrdenGenerator;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.Kit;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.KitRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.Orden;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenAdjunto;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenAdjuntoRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenArea;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenAreaActividad;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenPrenda;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenAdjuntoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenAreaActividadRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenAreaActividadResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenAreaRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenAreaResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenPrendaRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenPrendaResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.OrdenResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto.ReutilizarOrdenRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.service.OrdenService;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.Pedido;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.PedidoRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Secuencias.SecuenciaService;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class OrdenServiceImpl implements OrdenService {

    private static final Set<String> CATEGORIAS = Set.of("Amateur", "Semi", "Profesional", "Pro Elite");
    private static final Set<String> TIPOS_DISENO = Set.of("Nuevo", "Pasado", "Ambos");
    private static final Set<String> GENEROS = Set.of("hombre", "mujer", "niño");
    private static final int OBS_MAX = 300;

    private final OrdenRepository ordenRepository;
    private final OrdenAdjuntoRepository ordenAdjuntoRepository;
    private final PedidoRepository pedidoRepository;
    private final KitRepository kitRepository;
    private final ActividadCatalogoRepository actividadCatalogoRepository;
    private final SecuenciaService secuenciaService;

    @Override
    @Transactional(readOnly = true)
    public List<OrdenResponse> findByPedido(String pedidoId) {
        requirePedido(pedidoId);
        return ordenRepository.findByPedido_IdOrderByIdAsc(pedidoId).stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public OrdenResponse findById(String id) {
        return toResponse(findEntity(id));
    }

    @Override
    public OrdenResponse create(OrdenRequest request) {
        if (request == null) {
            throw new AppException(HttpStatus.BAD_REQUEST, "La orden es requerida.");
        }
        Pedido pedido = requirePedido(request.getPedidoId());
        if (pedido.isCerrado()) {
            throw new AppException(HttpStatus.CONFLICT, "El pedido está cerrado.");
        }
        if (pedido.isVencido()) {
            throw new AppException(HttpStatus.CONFLICT, "La fecha límite venció. No se pueden agregar más órdenes.");
        }

        Kit kit = null;
        if (request.getKitId() != null) {
            kit = kitRepository.findById(request.getKitId())
                    .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Kit no encontrado."));
            if (!kit.getPedido().getId().equals(pedido.getId())) {
                throw new AppException(HttpStatus.BAD_REQUEST, "El kit no pertenece a este pedido.");
            }
        }

        List<OrdenPrendaRequest> clothesReq = request.getClothes();
        if (clothesReq == null || clothesReq.isEmpty()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Debes agregar al menos una prenda antes de confirmar la orden.");
        }

        String disciplina = requireText(request.getDisciplina(), "Disciplina es requerida.", 60);
        String categoria = requireCategoria(request.getCategoria());
        String tipoSolicitud = requireText(request.getTipoSolicitud(), "Tipo de solicitud es requerido.", 60);
        String tipoDiseno = normalizeTipoDiseno(request.getTipoDiseno());
        String observaciones = normalizeObservaciones(request.getObservaciones());

        String ordenId = secuenciaService.nextOrdenId();
        String code = CodigoOrdenGenerator.buildCode(ordenId, disciplina, tipoSolicitud);

        Orden orden = Orden.builder()
                .id(ordenId)
                .code(code)
                .pedido(pedido)
                .kit(kit)
                .status(pedido.isConfirmado() ? Pedido.EN_PRODUCCION : Pedido.EN_PROGRESO)
                .disciplina(disciplina)
                .categoria(categoria)
                .tipoSolicitud(tipoSolicitud)
                .tipoDiseno(tipoDiseno)
                .observaciones(observaciones)
                .fechaCreacion(LocalDateTime.now())
                .areas(new ArrayList<>())
                .clothes(new ArrayList<>())
                .adjuntos(new ArrayList<>())
                .build();

        aplicarAreas(orden, request.getAreas());
        aplicarPrendas(orden, clothesReq);

        return toResponse(ordenRepository.save(orden));
    }

    @Override
    public OrdenResponse actualizarPrendas(String id, List<OrdenPrendaRequest> clothes) {
        Orden orden = findEntity(id);
        if (clothes == null || clothes.isEmpty()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "La orden debe tener al menos una prenda.");
        }
        orden.getClothes().clear();
        aplicarPrendas(orden, clothes);
        return toResponse(ordenRepository.save(orden));
    }

    /**
     * Duplica una orden existente (suelta o dentro de un kit) como punto de partida
     * de una orden nueva, en el mismo pedido — replica reutilizarOrden del frontend
     * anterior. Si `request.kitId` viene, la copia se une a ese kit al crearse.
     */
    @Override
    public OrdenResponse reutilizar(String id, ReutilizarOrdenRequest request) {
        Orden original = findEntity(id);
        Pedido pedido = original.getPedido();
        if (pedido.isCerrado()) {
            throw new AppException(HttpStatus.CONFLICT, "El pedido está cerrado.");
        }
        if (pedido.isVencido()) {
            throw new AppException(HttpStatus.CONFLICT, "La fecha límite venció. No se pueden agregar más órdenes.");
        }

        Long kitId = request == null ? null : request.getKitId();
        Kit kitDestino = null;
        if (kitId != null) {
            kitDestino = kitRepository.findById(kitId)
                    .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Kit no encontrado."));
            if (!kitDestino.getPedido().getId().equals(pedido.getId())) {
                throw new AppException(HttpStatus.BAD_REQUEST, "El kit no pertenece a este pedido.");
            }
        }

        String nuevoId = secuenciaService.nextOrdenId();
        String code = CodigoOrdenGenerator.buildCode(nuevoId, original.getDisciplina(), original.getTipoSolicitud());

        Orden nuevaOrden = Orden.builder()
                .id(nuevoId)
                .code(code)
                .pedido(pedido)
                .kit(kitDestino)
                .status(pedido.isConfirmado() ? Pedido.EN_PRODUCCION : Pedido.EN_PROGRESO)
                .disciplina(original.getDisciplina())
                .categoria(original.getCategoria())
                .tipoSolicitud(original.getTipoSolicitud())
                .tipoDiseno(original.getTipoDiseno())
                .observaciones(original.getObservaciones())
                .fechaCreacion(LocalDateTime.now())
                .areas(new ArrayList<>())
                .clothes(new ArrayList<>())
                .adjuntos(new ArrayList<>())
                .build();

        for (OrdenArea areaOriginal : original.getAreas()) {
            OrdenArea nuevaArea = OrdenArea.builder()
                    .orden(nuevaOrden)
                    .areaNombre(areaOriginal.getAreaNombre())
                    .areaColor(areaOriginal.getAreaColor())
                    .posicion(areaOriginal.getPosicion())
                    .actividades(new ArrayList<>())
                    .build();
            for (OrdenAreaActividad actOriginal : areaOriginal.getActividades()) {
                nuevaArea.getActividades().add(OrdenAreaActividad.builder()
                        .ordenArea(nuevaArea)
                        .actividadNombre(actOriginal.getActividadNombre())
                        .tipo(actOriginal.getTipo())
                        .posicion(actOriginal.getPosicion())
                        .selectedOptions(new ArrayList<>(actOriginal.getSelectedOptions()))
                        .build());
            }
            nuevaOrden.getAreas().add(nuevaArea);
        }

        for (OrdenPrenda prendaOriginal : original.getClothes()) {
            nuevaOrden.getClothes().add(OrdenPrenda.builder()
                    .orden(nuevaOrden)
                    .nombre(prendaOriginal.getNombre())
                    .genero(prendaOriginal.getGenero())
                    .talla(prendaOriginal.getTalla())
                    .cantidad(prendaOriginal.getCantidad())
                    .build());
        }

        for (OrdenAdjunto adjuntoOriginal : original.getAdjuntos()) {
            nuevaOrden.getAdjuntos().add(OrdenAdjunto.builder()
                    .orden(nuevaOrden)
                    .nombre(adjuntoOriginal.getNombre())
                    .contentType(adjuntoOriginal.getContentType())
                    .tamano(adjuntoOriginal.getTamano())
                    .contenido(adjuntoOriginal.getContenido())
                    .fechaCreacion(LocalDateTime.now())
                    .build());
        }

        return toResponse(ordenRepository.save(nuevaOrden));
    }

    @Override
    public void delete(String id) {
        Orden orden = findEntity(id);
        if (orden.getPedido().isConfirmado()) {
            throw new AppException(HttpStatus.CONFLICT, "No se puede eliminar una orden de un pedido confirmado.");
        }
        ordenRepository.delete(orden);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrdenAdjuntoResponse> listAdjuntos(String ordenId) {
        return findEntity(ordenId).getAdjuntos().stream().map(this::toAdjuntoResponse).toList();
    }

    @Override
    public OrdenAdjuntoResponse addAdjunto(String ordenId, MultipartFile file) {
        Orden orden = findEntity(ordenId);
        AdjuntoValidator.validar(file, orden.getAdjuntos().size());
        try {
            OrdenAdjunto adjunto = OrdenAdjunto.builder()
                    .orden(orden)
                    .nombre(file.getOriginalFilename())
                    .contentType(file.getContentType())
                    .tamano(file.getSize())
                    .contenido(file.getBytes())
                    .fechaCreacion(LocalDateTime.now())
                    .build();
            return toAdjuntoResponse(ordenAdjuntoRepository.save(adjunto));
        } catch (IOException exception) {
            throw new AppException(HttpStatus.BAD_REQUEST, "No se pudo leer el archivo adjunto.");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public AdjuntoContenidoResponse descargarAdjunto(String ordenId, Long adjuntoId) {
        OrdenAdjunto adjunto = findAdjuntoEntity(ordenId, adjuntoId);
        return AdjuntoContenidoResponse.builder()
                .nombre(adjunto.getNombre())
                .contentType(adjunto.getContentType())
                .contenido(adjunto.getContenido())
                .build();
    }

    @Override
    public void removeAdjunto(String ordenId, Long adjuntoId) {
        ordenAdjuntoRepository.delete(findAdjuntoEntity(ordenId, adjuntoId));
    }

    // ─── helpers ────────────────────────────────────────────────────────────

    private void aplicarAreas(Orden orden, List<OrdenAreaRequest> areasReq) {
        if (areasReq == null) {
            return;
        }
        int posicion = 0;
        for (OrdenAreaRequest areaReq : areasReq) {
            String areaNombre = requireText(areaReq.getAreaNombre(), "El nombre del área es requerido.", 100);
            OrdenArea area = OrdenArea.builder()
                    .orden(orden)
                    .areaNombre(areaNombre)
                    .areaColor(trimOrNull(areaReq.getAreaColor()))
                    .posicion(posicion++)
                    .actividades(new ArrayList<>())
                    .build();

            int actPosicion = 0;
            List<OrdenAreaActividadRequest> actividadesReq = areaReq.getActividades();
            if (actividadesReq != null) {
                for (OrdenAreaActividadRequest actReq : actividadesReq) {
                    String actNombre = requireText(actReq.getActividadNombre(), "El nombre de la actividad es requerido.", 150);
                    String tipo = resolverTipoActividad(actNombre, actReq.getTipo());
                    List<String> opciones = actReq.getSelectedOptions() == null
                            ? new ArrayList<>() : new ArrayList<>(actReq.getSelectedOptions());
                    area.getActividades().add(OrdenAreaActividad.builder()
                            .ordenArea(area)
                            .actividadNombre(actNombre)
                            .tipo(tipo)
                            .posicion(actPosicion++)
                            .selectedOptions(opciones)
                            .build());
                }
            }
            orden.getAreas().add(area);
        }
    }

    private void aplicarPrendas(Orden orden, List<OrdenPrendaRequest> clothesReq) {
        for (OrdenPrendaRequest c : clothesReq) {
            String nombre = requireText(c.getNombre(), "El nombre de la prenda es requerido.", 100);
            String genero = requireGenero(c.getGenero());
            String talla = requireText(c.getTalla(), "La talla es requerida.", 10);
            int cantidad = requireCantidad(c.getCantidad());
            orden.getClothes().add(OrdenPrenda.builder()
                    .orden(orden)
                    .nombre(nombre)
                    .genero(genero)
                    .talla(talla)
                    .cantidad(cantidad)
                    .build());
        }
    }

    private String resolverTipoActividad(String actividadNombre, String tipoSolicitado) {
        if (tipoSolicitado != null && !tipoSolicitado.isBlank()) {
            return tipoSolicitado.trim();
        }
        ActividadCatalogo catalogo = actividadCatalogoRepository.findByNombreIgnoreCase(actividadNombre)
                .orElseThrow(() -> new AppException(HttpStatus.BAD_REQUEST,
                        "La actividad '" + actividadNombre + "' no existe en el catálogo."));
        return catalogo.getTipo();
    }

    private String requireText(String value, String message, int maxLen) {
        if (value == null || value.isBlank()) {
            throw new AppException(HttpStatus.BAD_REQUEST, message);
        }
        String trimmed = value.trim();
        if (trimmed.length() > maxLen) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Máximo " + maxLen + " caracteres.");
        }
        return trimmed;
    }

    private String requireCategoria(String value) {
        if (value == null || !CATEGORIAS.contains(value.trim())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Selecciona una calidad de producto válida.");
        }
        return value.trim();
    }

    private String requireGenero(String value) {
        if (value == null || !GENEROS.contains(value.trim())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El género de la prenda debe ser hombre, mujer o niño.");
        }
        return value.trim();
    }

    private int requireCantidad(Integer value) {
        if (value == null || value < 1 || value > 999) {
            throw new AppException(HttpStatus.BAD_REQUEST, "La cantidad debe ser un entero entre 1 y 999.");
        }
        return value;
    }

    private String normalizeTipoDiseno(String value) {
        if (value == null || value.isBlank()) {
            return "Nuevo";
        }
        String trimmed = value.trim();
        if (!TIPOS_DISENO.contains(trimmed)) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El tipo de diseño debe ser Nuevo, Pasado o Ambos.");
        }
        return trimmed;
    }

    private String normalizeObservaciones(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String trimmed = value.trim();
        if (trimmed.length() > OBS_MAX) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Máximo " + OBS_MAX + " caracteres.");
        }
        return trimmed;
    }

    private String trimOrNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private Pedido requirePedido(String pedidoId) {
        if (pedidoId == null || pedidoId.isBlank()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El identificador del pedido es requerido.");
        }
        return pedidoRepository.findById(pedidoId.trim())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Pedido no encontrado."));
    }

    private Orden findEntity(String id) {
        if (id == null || id.isBlank()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El identificador de la orden es requerido.");
        }
        return ordenRepository.findById(id.trim())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Orden no encontrada."));
    }

    private OrdenAdjunto findAdjuntoEntity(String ordenId, Long adjuntoId) {
        OrdenAdjunto adjunto = ordenAdjuntoRepository.findById(adjuntoId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Adjunto no encontrado."));
        if (!adjunto.getOrden().getId().equals(ordenId)) {
            throw new AppException(HttpStatus.NOT_FOUND, "Adjunto no encontrado.");
        }
        return adjunto;
    }

    private OrdenResponse toResponse(Orden orden) {
        List<OrdenAreaResponse> areas = orden.getAreas().stream().map(this::toAreaResponse).toList();
        List<OrdenPrendaResponse> clothes = orden.getClothes().stream().map(this::toPrendaResponse).toList();
        int totalPiezas = orden.getClothes().stream().mapToInt(OrdenPrenda::getCantidad).sum();
        return OrdenResponse.builder()
                .id(orden.getId())
                .code(orden.getCode())
                .pedidoId(orden.getPedido().getId())
                .kitId(orden.getKit() == null ? null : orden.getKit().getId())
                .status(orden.getStatus())
                .disciplina(orden.getDisciplina())
                .categoria(orden.getCategoria())
                .tipoSolicitud(orden.getTipoSolicitud())
                .tipoDiseno(orden.getTipoDiseno())
                .observaciones(orden.getObservaciones())
                .areas(areas)
                .clothes(clothes)
                .totalPiezas(totalPiezas)
                .fechaCreacion(orden.getFechaCreacion())
                .build();
    }

    private OrdenAreaResponse toAreaResponse(OrdenArea area) {
        return OrdenAreaResponse.builder()
                .id(area.getId())
                .areaNombre(area.getAreaNombre())
                .areaColor(area.getAreaColor())
                .posicion(area.getPosicion())
                .actividades(area.getActividades().stream().map(this::toActividadResponse).toList())
                .build();
    }

    private OrdenAreaActividadResponse toActividadResponse(OrdenAreaActividad actividad) {
        return OrdenAreaActividadResponse.builder()
                .id(actividad.getId())
                .actividadNombre(actividad.getActividadNombre())
                .tipo(actividad.getTipo())
                .selectedOptions(new ArrayList<>(actividad.getSelectedOptions()))
                .build();
    }

    private OrdenPrendaResponse toPrendaResponse(OrdenPrenda prenda) {
        return OrdenPrendaResponse.builder()
                .id(prenda.getId())
                .nombre(prenda.getNombre())
                .genero(prenda.getGenero())
                .talla(prenda.getTalla())
                .cantidad(prenda.getCantidad())
                .build();
    }

    private OrdenAdjuntoResponse toAdjuntoResponse(OrdenAdjunto adjunto) {
        return OrdenAdjuntoResponse.builder()
                .id(adjunto.getId())
                .nombre(adjunto.getNombre())
                .contentType(adjunto.getContentType())
                .tamano(adjunto.getTamano())
                .fechaCreacion(adjunto.getFechaCreacion())
                .build();
    }
}
