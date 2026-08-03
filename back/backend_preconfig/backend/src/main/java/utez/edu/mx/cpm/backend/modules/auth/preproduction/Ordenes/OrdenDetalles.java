package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * Configuración completa de una orden (áreas/actividades + prendas), guardada
 * como un único bloque inmutable en Orden.detalles (columna JSON). Reemplaza
 * las tablas relacionales orden_areas/orden_area_actividades/
 * orden_area_actividad_opciones/orden_prendas: ninguna de las dos listas se
 * edita fila por fila en ningún endpoint (areas se escribe una sola vez al
 * crear la orden, clothes se reemplaza completo vía PUT /ordenes/{id}/prendas),
 * así que un blob reemplazado-completo no pierde ninguna capacidad existente.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenDetalles {

    @Builder.Default
    private List<OrdenAreaDetalle> areas = new ArrayList<>();

    @Builder.Default
    private List<OrdenPrendaDetalle> clothes = new ArrayList<>();

    /** Deep copy usado por Orden/PedidoServiceImpl al reutilizar una orden existente. */
    public static OrdenDetalles copyOf(OrdenDetalles original) {
        if (original == null) {
            return OrdenDetalles.builder().build();
        }
        List<OrdenAreaDetalle> areas = new ArrayList<>();
        for (OrdenAreaDetalle area : original.getAreas()) {
            areas.add(OrdenAreaDetalle.copyOf(area));
        }
        List<OrdenPrendaDetalle> clothes = new ArrayList<>();
        for (OrdenPrendaDetalle prenda : original.getClothes()) {
            clothes.add(OrdenPrendaDetalle.copyOf(prenda));
        }
        return OrdenDetalles.builder().areas(areas).clothes(clothes).build();
    }
}
