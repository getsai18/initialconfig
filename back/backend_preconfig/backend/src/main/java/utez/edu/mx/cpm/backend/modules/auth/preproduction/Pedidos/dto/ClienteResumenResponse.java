package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/** Vista del Gestor sobre un Cliente: catálogo (initialConfig) + agregados de Pedido. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClienteResumenResponse {
    private String id;
    private String nombre;
    private String vendor;
    private String informacion;
    private long totalPedidos;
    private LocalDate ultimoPedido;
}
