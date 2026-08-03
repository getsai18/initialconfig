package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PedidoResponse {
    private String id;
    private String clienteId;
    private String clienteNombre;
    private LocalDate fecha;
    private LocalDate fechaLimite;
    private String status;
    private boolean confirmado;
    private boolean vencido;
    private long totalOrdenes;
    private long totalKits;
    private LocalDateTime fechaCreacion;
}
