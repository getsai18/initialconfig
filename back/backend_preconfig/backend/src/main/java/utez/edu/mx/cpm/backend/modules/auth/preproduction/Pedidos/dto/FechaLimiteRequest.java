package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FechaLimiteRequest {
    private String fechaLimite;
}
