package utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto;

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
public class AgregarOrdenesKitRequest {
    @NotEmpty(message = "Selecciona al menos una orden.")
    private List<String> ordenIds;
}
