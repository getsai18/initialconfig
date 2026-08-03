package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Un área activa dentro de la orden. El orden de la lista `areas` en
 * OrdenRequest define la secuencia de producción (areaSequence del frontend
 * viejo) — no hay un campo `posicion` explícito en el request, se deriva del
 * índice al guardar.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenAreaRequest {
    private String areaNombre;
    private String areaColor;
    private List<OrdenAreaActividadRequest> actividades;
}
