package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenRequest {
    @NotBlank(message = "El identificador del pedido es requerido.")
    private String pedidoId;
    /** Opcional: si viene, la orden nace ya asignada a ese kit. */
    private Long kitId;
    // disciplina/categoria/tipoSolicitud se validan en el service (longitud
    // máxima y, en el caso de categoria, whitelist) para mantener un solo
    // origen de mensajes de error consistentes con el resto del módulo.
    private String disciplina;
    private String categoria;
    private String tipoSolicitud;
    private String tipoDiseno;
    private String observaciones;
    private List<OrdenAreaRequest> areas;
    @NotEmpty(message = "Debes agregar al menos una prenda antes de confirmar la orden.")
    @Valid
    private List<OrdenPrendaRequest> clothes;
}
