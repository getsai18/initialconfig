package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

/**
 * Actividad configurada dentro de un área de la orden. `actividadNombre` y
 * `tipo` son snapshot del catálogo (ActividadCatalogo) tomado al agregarla —
 * igual que en el frontend viejo, que copiaba el objeto completo del catálogo
 * al estado del wizard sin volver a sincronizarlo. `selectedOptions` guarda
 * las opciones elegidas (radio: 1 valor, checkbox: N valores, texto: 1 valor
 * libre); soporta el prefijo "Etiqueta: valor" usado por la opción "Otro".
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "orden_area_actividades")
public class OrdenAreaActividad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "orden_area_id", nullable = false)
    @ToString.Exclude
    private OrdenArea ordenArea;

    @Column(name = "actividad_nombre", nullable = false, length = 150)
    private String actividadNombre;

    /** radio | checkbox | texto — snapshot de ActividadCatalogo.tipo. */
    @Column(nullable = false, length = 20)
    private String tipo;

    @Column(nullable = false)
    private int posicion;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "orden_area_actividad_opciones", joinColumns = @JoinColumn(name = "actividad_id"))
    @OrderColumn(name = "orden")
    @Column(name = "opcion", length = 255)
    @Builder.Default
    private List<String> selectedOptions = new ArrayList<>();
}
