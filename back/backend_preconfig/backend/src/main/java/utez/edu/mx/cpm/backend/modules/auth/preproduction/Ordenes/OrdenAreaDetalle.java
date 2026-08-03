package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * Área de producción activa dentro de una orden. Se guarda como snapshot
 * (nombre + color) tomado del catálogo de Areas al confirmar la orden, no
 * como FK viva: así una orden ya creada no cambia si luego se renombra,
 * desactiva o borra esa área del catálogo (decisión de diseño heredada).
 * `posicion` define el orden del flujo de producción (areaSequence). Vive
 * dentro de Orden.detalles (columna JSON) — ya no es una fila propia en BD.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenAreaDetalle {

    private String areaNombre;

    private String areaColor;

    private int posicion;

    @Builder.Default
    private List<OrdenAreaActividadDetalle> actividades = new ArrayList<>();

    public static OrdenAreaDetalle copyOf(OrdenAreaDetalle original) {
        List<OrdenAreaActividadDetalle> actividades = new ArrayList<>();
        for (OrdenAreaActividadDetalle actividad : original.getActividades()) {
            actividades.add(OrdenAreaActividadDetalle.copyOf(actividad));
        }
        return OrdenAreaDetalle.builder()
                .areaNombre(original.getAreaNombre())
                .areaColor(original.getAreaColor())
                .posicion(original.getPosicion())
                .actividades(actividades)
                .build();
    }
}
