package utez.edu.mx.cpm.backend.modules.auth.initialConfig.Areas.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AreaRequest {
    @NotBlank(message = "El nombre del área es requerido.")
    private String nombre;
    private String descripcion;
    // estado ya no se acepta del cliente: se recalcula automáticamente según
    // los usuarios activos asignados al área (ver AreaServiceImpl).
    private String estado;
}

