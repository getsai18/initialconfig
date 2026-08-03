package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import utez.edu.mx.cpm.backend.kernel.dto.AdjuntoContenidoResponse;
import utez.edu.mx.cpm.backend.kernel.exceptions.AppException;
import utez.edu.mx.cpm.backend.modules.auth.initialConfig.Clientes.Cliente;
import utez.edu.mx.cpm.backend.modules.auth.initialConfig.Clientes.ClienteRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.AdjuntoValidator;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.CodigoOrdenGenerator;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.Kit;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.KitRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.Orden;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenAdjunto;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenArea;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenAreaActividad;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenPrenda;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.OrdenRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.ClienteResumenProjection;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.Pedido;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.PedidoAdjunto;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.PedidoAdjuntoRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.PedidoRepository;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.ClienteResumenResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.FechaLimiteRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoAdjuntoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoRequest;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto.PedidoResponse;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Secuencias.SecuenciaService;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class PedidoServiceImpl implements utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.service.PedidoService {

    private final PedidoRepository pedidoRepository;
    private final PedidoAdjuntoRepository pedidoAdjuntoRepository;
    private final KitRepository kitRepository;
    private final OrdenRepository ordenRepository;
    private final ClienteRepository clienteRepository;
    private final SecuenciaService secuenciaService;

    @Override
    @Transactional(readOnly = true)
    public Page<PedidoResponse> findAll(Pageable pageable, String q) {
        Page<Pedido> page = (q == null || q.isBlank())
                ? pedidoRepository.findAll(pageable)
                : pedidoRepository.findByIdContainingIgnoreCase(q.trim(), pageable);
        return page.map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PedidoResponse> findByCliente(String clienteId, Pageable pageable, String q) {
        requireCliente(clienteId);
        String term = (q == null || q.isBlank()) ? null : q.trim();
        return pedidoRepository.search(clienteId, term, pageable).map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ClienteResumenResponse> resumenClientes(Pageable pageable, String q) {
        String term = (q == null || q.isBlank()) ? null : q.trim();
        return pedidoRepository.resumenClientes(term, pageable).map(this::toResumenResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public PedidoResponse findById(String id) {
        return toResponse(findEntity(id));
    }

    @Override
    public PedidoResponse create(PedidoRequest request) {
        Cliente cliente = requireCliente(request == null ? null : request.getClienteId());
        Pedido pedido = Pedido.builder()
                .id(secuenciaService.nextPedidoId())
                .cliente(cliente)
                .fecha(LocalDate.now())
                .fechaLimite(null)
                .status(Pedido.EN_PROGRESO)
                .confirmado(false)
                .fechaCreacion(LocalDateTime.now())
                .build();
        return toResponse(pedidoRepository.save(pedido));
    }

    @Override
    public PedidoResponse actualizarFechaLimite(String id, FechaLimiteRequest request) {
        Pedido pedido = findEntity(id);
        if (pedido.isCerrado()) {
            throw new AppException(HttpStatus.CONFLICT, "El pedido está cerrado y no admite cambios.");
        }
        String raw = request == null ? null : request.getFechaLimite();
        if (raw == null || raw.isBlank()) {
            pedido.setFechaLimite(null);
        } else {
            try {
                pedido.setFechaLimite(LocalDate.parse(raw.trim()));
            } catch (Exception exception) {
                throw new AppException(HttpStatus.BAD_REQUEST, "La fecha límite debe tener formato YYYY-MM-DD.");
            }
        }
        return toResponse(pedidoRepository.save(pedido));
    }

    @Override
    public PedidoResponse confirmar(String id) {
        Pedido pedido = findEntity(id);
        if (pedido.getFechaLimite() == null) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Debes ingresar una fecha límite antes de confirmar el pedido.");
        }
        List<Orden> ordenes = ordenRepository.findByPedido_IdOrderByIdAsc(id);
        if (ordenes.isEmpty()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El pedido debe tener al menos una orden antes de confirmarse.");
        }

        pedido.setConfirmado(true);
        pedido.setStatus(Pedido.EN_PRODUCCION);
        pedidoRepository.save(pedido);

        ordenes.forEach(orden -> orden.setStatus(Pedido.EN_PRODUCCION));
        ordenRepository.saveAll(ordenes);

        List<Kit> kits = kitRepository.findByPedido_IdOrderByIdAsc(id);
        kits.forEach(kit -> kit.setStatus(Pedido.EN_PRODUCCION));
        kitRepository.saveAll(kits);

        return toResponse(pedido);
    }

    @Override
    public void delete(String id) {
        Pedido pedido = findEntity(id);
        if (pedido.isConfirmado()) {
            throw new AppException(HttpStatus.CONFLICT, "No se puede eliminar un pedido confirmado.");
        }
        if (ordenRepository.countByPedido_Id(id) > 0 || kitRepository.countByPedido_Id(id) > 0) {
            throw new AppException(HttpStatus.CONFLICT, "El pedido debe estar vacío (sin órdenes ni kits) para poder eliminarse.");
        }
        pedidoRepository.delete(pedido);
    }

    /**
     * Duplica un pedido completo (kits, órdenes, prendas, adjuntos y config de
     * áreas) como punto de partida de un pedido nuevo, siempre en borrador —
     * replica _ejecutarReutilizarPedido del frontend anterior.
     */
    @Override
    public PedidoResponse reutilizar(String id) {
        Pedido original = findEntity(id);
        List<Kit> kitsOriginales = kitRepository.findByPedido_IdOrderByIdAsc(id);
        List<Orden> ordenesOriginales = ordenRepository.findByPedido_IdOrderByIdAsc(id);

        Pedido nuevoPedido = Pedido.builder()
                .id(secuenciaService.nextPedidoId())
                .cliente(original.getCliente())
                .fecha(LocalDate.now())
                .fechaLimite(null)
                .status(Pedido.EN_PROGRESO)
                .confirmado(false)
                .fechaCreacion(LocalDateTime.now())
                .build();
        pedidoRepository.save(nuevoPedido);

        for (PedidoAdjunto adjunto : original.getAdjuntos()) {
            pedidoAdjuntoRepository.save(PedidoAdjunto.builder()
                    .pedido(nuevoPedido)
                    .nombre(adjunto.getNombre())
                    .contentType(adjunto.getContentType())
                    .tamano(adjunto.getTamano())
                    .contenido(adjunto.getContenido())
                    .fechaCreacion(LocalDateTime.now())
                    .build());
        }

        Map<Long, Kit> kitIdMap = new HashMap<>();
        for (Kit kitOriginal : kitsOriginales) {
            Kit nuevoKit = Kit.builder()
                    .pedido(nuevoPedido)
                    .nombre(kitOriginal.getNombre())
                    .fecha(LocalDate.now())
                    .status(null)
                    .build();
            kitRepository.save(nuevoKit);
            kitIdMap.put(kitOriginal.getId(), nuevoKit);
        }

        for (Orden ordenOriginal : ordenesOriginales) {
            String nuevoOrdenId = secuenciaService.nextOrdenId();
            Kit kitDestino = ordenOriginal.getKit() == null ? null : kitIdMap.get(ordenOriginal.getKit().getId());

            Orden nuevaOrden = Orden.builder()
                    .id(nuevoOrdenId)
                    .code(CodigoOrdenGenerator.buildCode(nuevoOrdenId, ordenOriginal.getDisciplina(), ordenOriginal.getTipoSolicitud()))
                    .pedido(nuevoPedido)
                    .kit(kitDestino)
                    .status(Pedido.EN_PROGRESO)
                    .disciplina(ordenOriginal.getDisciplina())
                    .categoria(ordenOriginal.getCategoria())
                    .tipoSolicitud(ordenOriginal.getTipoSolicitud())
                    .tipoDiseno(ordenOriginal.getTipoDiseno())
                    .observaciones(ordenOriginal.getObservaciones())
                    .fechaCreacion(LocalDateTime.now())
                    .areas(new ArrayList<>())
                    .clothes(new ArrayList<>())
                    .adjuntos(new ArrayList<>())
                    .build();

            for (OrdenArea areaOriginal : ordenOriginal.getAreas()) {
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

            for (OrdenPrenda prendaOriginal : ordenOriginal.getClothes()) {
                nuevaOrden.getClothes().add(OrdenPrenda.builder()
                        .orden(nuevaOrden)
                        .nombre(prendaOriginal.getNombre())
                        .genero(prendaOriginal.getGenero())
                        .talla(prendaOriginal.getTalla())
                        .cantidad(prendaOriginal.getCantidad())
                        .build());
            }

            for (OrdenAdjunto adjuntoOriginal : ordenOriginal.getAdjuntos()) {
                nuevaOrden.getAdjuntos().add(OrdenAdjunto.builder()
                        .orden(nuevaOrden)
                        .nombre(adjuntoOriginal.getNombre())
                        .contentType(adjuntoOriginal.getContentType())
                        .tamano(adjuntoOriginal.getTamano())
                        .contenido(adjuntoOriginal.getContenido())
                        .fechaCreacion(LocalDateTime.now())
                        .build());
            }

            ordenRepository.save(nuevaOrden);
        }

        return toResponse(nuevoPedido);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PedidoAdjuntoResponse> listAdjuntos(String pedidoId) {
        return findEntity(pedidoId).getAdjuntos().stream().map(this::toAdjuntoResponse).toList();
    }

    @Override
    public PedidoAdjuntoResponse addAdjunto(String pedidoId, MultipartFile file) {
        Pedido pedido = findEntity(pedidoId);
        AdjuntoValidator.validar(file, pedido.getAdjuntos().size());
        try {
            PedidoAdjunto adjunto = PedidoAdjunto.builder()
                    .pedido(pedido)
                    .nombre(file.getOriginalFilename())
                    .contentType(file.getContentType())
                    .tamano(file.getSize())
                    .contenido(file.getBytes())
                    .fechaCreacion(LocalDateTime.now())
                    .build();
            return toAdjuntoResponse(pedidoAdjuntoRepository.save(adjunto));
        } catch (IOException exception) {
            throw new AppException(HttpStatus.BAD_REQUEST, "No se pudo leer el archivo adjunto.");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public AdjuntoContenidoResponse descargarAdjunto(String pedidoId, Long adjuntoId) {
        PedidoAdjunto adjunto = findAdjuntoEntity(pedidoId, adjuntoId);
        return AdjuntoContenidoResponse.builder()
                .nombre(adjunto.getNombre())
                .contentType(adjunto.getContentType())
                .contenido(adjunto.getContenido())
                .build();
    }

    @Override
    public void removeAdjunto(String pedidoId, Long adjuntoId) {
        pedidoAdjuntoRepository.delete(findAdjuntoEntity(pedidoId, adjuntoId));
    }

    private PedidoAdjunto findAdjuntoEntity(String pedidoId, Long adjuntoId) {
        PedidoAdjunto adjunto = pedidoAdjuntoRepository.findById(adjuntoId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Adjunto no encontrado."));
        if (!adjunto.getPedido().getId().equals(pedidoId)) {
            throw new AppException(HttpStatus.NOT_FOUND, "Adjunto no encontrado.");
        }
        return adjunto;
    }

    private Cliente requireCliente(String clienteId) {
        if (clienteId == null || clienteId.isBlank()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El cliente es requerido.");
        }
        return clienteRepository.findById(clienteId.trim())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Cliente no encontrado."));
    }

    private Pedido findEntity(String id) {
        if (id == null || id.isBlank()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El identificador del pedido es requerido.");
        }
        return pedidoRepository.findById(id.trim())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Pedido no encontrado."));
    }

    private PedidoResponse toResponse(Pedido pedido) {
        return PedidoResponse.builder()
                .id(pedido.getId())
                .clienteId(pedido.getCliente().getId())
                .clienteNombre(pedido.getCliente().getNombre())
                .fecha(pedido.getFecha())
                .fechaLimite(pedido.getFechaLimite())
                .status(pedido.getStatus())
                .confirmado(pedido.isConfirmado())
                .vencido(pedido.isVencido())
                .totalOrdenes(ordenRepository.countByPedido_Id(pedido.getId()))
                .totalKits(kitRepository.countByPedido_Id(pedido.getId()))
                .fechaCreacion(pedido.getFechaCreacion())
                .build();
    }

    private ClienteResumenResponse toResumenResponse(ClienteResumenProjection projection) {
        return ClienteResumenResponse.builder()
                .id(projection.getId())
                .nombre(projection.getNombre())
                .vendor(projection.getVendor())
                .informacion(projection.getInformacion())
                .totalPedidos(projection.getTotalPedidos() == null ? 0 : projection.getTotalPedidos())
                .ultimoPedido(projection.getUltimoPedido())
                .build();
    }

    private PedidoAdjuntoResponse toAdjuntoResponse(PedidoAdjunto adjunto) {
        return PedidoAdjuntoResponse.builder()
                .id(adjunto.getId())
                .nombre(adjunto.getNombre())
                .contentType(adjunto.getContentType())
                .tamano(adjunto.getTamano())
                .fechaCreacion(adjunto.getFechaCreacion())
                .build();
    }
}
