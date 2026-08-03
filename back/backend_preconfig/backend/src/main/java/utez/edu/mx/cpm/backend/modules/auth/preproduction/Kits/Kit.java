package utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;
import utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.Pedido;

import java.time.LocalDate;

/**
 * Agrupa varias Ordenes de un mismo Pedido. Una Orden solo puede pertenecer a
 * un Kit a la vez (Orden.kit es la FK dueña de la relación) — mover una orden
 * a otro kit simplemente reasigna esa FK, igual que en el sistema anterior
 * (confirmarAgregarOrdenesKit sacaba la orden de cualquier otro kit).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "kits")
public class Kit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    @ToString.Exclude
    private Pedido pedido;

    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(nullable = false)
    private LocalDate fecha;

    /** Nulo mientras el pedido no se confirma (igual que status:undefined en el frontend viejo). */
    @Column(length = 20)
    private String status;
}
