package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * Actividad configurada dentro de un área de la orden, tal como quedó snapshot
 * del catálogo (ActividadCatalogo) al agregarla. Vive dentro de Orden.detalles
 * (columna JSON) — ya no es una fila propia en BD.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenAreaActividadDetalle {

    private String actividadNombre;

    /** radio | checkbox | texto — snapshot de ActividadCatalogo.tipo. */
    private String tipo;

    private int posicion;

    @Builder.Default
    private List<String> selectedOptions = new ArrayList<>();

    public static OrdenAreaActividadDetalle copyOf(OrdenAreaActividadDetalle original) {
        return OrdenAreaActividadDetalle.builder()
                .actividadNombre(original.getActividadNombre())
                .tipo(original.getTipo())
                .posicion(original.getPosicion())
                .selectedOptions(new ArrayList<>(original.getSelectedOptions()))
                .build();
    }
}
