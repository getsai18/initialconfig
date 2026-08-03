package utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KitRequest {
    @NotBlank(message = "El nombre del kit es requerido.")
    private String nombre;
}
