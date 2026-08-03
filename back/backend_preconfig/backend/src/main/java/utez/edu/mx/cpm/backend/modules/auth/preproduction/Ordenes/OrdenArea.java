package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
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
 * Área de producción activa dentro de una Orden. Se guarda como snapshot
 * (nombre + color) tomado del catálogo de Areas al confirmar la orden, no
 * como FK viva: así una orden ya confirmada no cambia si el admin luego
 * renombra, desactiva o borra esa área (decisión de diseño confirmada).
 * `posicion` define el orden del flujo de producción (areaSequence).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "orden_areas")
public class OrdenArea {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "orden_id", nullable = false)
    @ToString.Exclude
    private Orden orden;

    @Column(name = "area_nombre", nullable = false, length = 100)
    private String areaNombre;

    @Column(name = "area_color", length = 20)
    private String areaColor;

    @Column(nullable = false)
    private int posicion;

    @OneToMany(mappedBy = "ordenArea", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("posicion asc")
    @ToString.Exclude
    @Builder.Default
    private List<OrdenAreaActividad> actividades = new ArrayList<>();
}
