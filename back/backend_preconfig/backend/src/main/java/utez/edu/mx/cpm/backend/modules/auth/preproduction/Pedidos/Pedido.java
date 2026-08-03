package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos;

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
import utez.edu.mx.cpm.backend.modules.auth.initialConfig.Clientes.Cliente;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Estados válidos de status (Pedido, Kit, Orden), replicando el modelo de 3
 * estados vigente en el frontend (helpers.ts displayStatus): "En progreso"
 * (borrador) -> "En producción" (pedido confirmado) -> "Terminado" (se marca
 * desde el módulo de Producción, aún no construido).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "pedidos")
public class Pedido {

    public static final String EN_PROGRESO = "En progreso";
    public static final String EN_PRODUCCION = "En producción";
    public static final String TERMINADO = "Terminado";

    @Id
    @Column(length = 40)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    @ToString.Exclude
    private Cliente cliente;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(name = "fecha_limite")
    private LocalDate fechaLimite;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(nullable = false)
    private boolean confirmado;

    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("id asc")
    @ToString.Exclude
    @Builder.Default
    private List<PedidoAdjunto> adjuntos = new ArrayList<>();

    public boolean isVencido() {
        return fechaLimite != null && fechaLimite.isBefore(LocalDate.now());
    }

    public boolean isCerrado() {
        return TERMINADO.equals(status);
    }
}
