package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Prenda + cantidad dentro de una orden. Vive dentro de Orden.detalles
 * (columna JSON) — ya no es una fila propia en BD.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenPrendaDetalle {

    private String nombre;

    /** hombre | mujer | niño */
    private String genero;

    private String talla;

    private int cantidad;

    public static OrdenPrendaDetalle copyOf(OrdenPrendaDetalle original) {
        return OrdenPrendaDetalle.builder()
                .nombre(original.getNombre())
                .genero(original.getGenero())
                .talla(original.getTalla())
                .cantidad(original.getCantidad())
                .build();
    }
}
