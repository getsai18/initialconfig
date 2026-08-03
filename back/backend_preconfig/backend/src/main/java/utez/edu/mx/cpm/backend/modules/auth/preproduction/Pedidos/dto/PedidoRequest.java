package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PedidoRequest {
    @NotBlank(message = "El cliente es requerido.")
    private String clienteId;
}
