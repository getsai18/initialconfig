package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Cuerpo opcional de POST /ordenes/{id}/reutilizar — replica reutilizarOrden(ordenId, kitId?)
 * del frontend anterior: si kitId viene, la copia nace ya unida a ese kit del mismo pedido.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReutilizarOrdenRequest {
    private Long kitId;
}
