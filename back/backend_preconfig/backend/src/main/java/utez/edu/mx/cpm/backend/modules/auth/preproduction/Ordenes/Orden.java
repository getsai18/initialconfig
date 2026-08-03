package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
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
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.Kit;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.Pedido;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "ordenes")
public class Orden {

    /** Ver Pedido.NUEVO/EN_PRODUCCION/TERMINADO — mismo modelo de 3 estados. */

    @Id
    @Column(length = 40)
    private String id;

    /** Código interno para trazabilidad: {id}-{DISCIPLINA}-{TipoSolicitud}. */
    @Column(nullable = false, length = 150)
    private String code;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    @ToString.Exclude
    private Pedido pedido;

    /** Nulo = orden suelta (no pertenece a ningún kit). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "kit_id")
    @ToString.Exclude
    private Kit kit;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(nullable = false, length = 60)
    private String disciplina;

    @Column(nullable = false, length = 30)
    private String categoria;

    @Column(name = "tipo_solicitud", nullable = false, length = 60)
    private String tipoSolicitud;

    @Column(name = "tipo_diseno", nullable = false, length = 10)
    private String tipoDiseno;

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @OneToMany(mappedBy = "orden", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("posicion asc")
    @ToString.Exclude
    @Builder.Default
    private List<OrdenArea> areas = new ArrayList<>();

    @OneToMany(mappedBy = "orden", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("id asc")
    @ToString.Exclude
    @Builder.Default
    private List<OrdenPrenda> clothes = new ArrayList<>();

    @OneToMany(mappedBy = "orden", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("id asc")
    @ToString.Exclude
    @Builder.Default
    private List<OrdenAdjunto> adjuntos = new ArrayList<>();
}
