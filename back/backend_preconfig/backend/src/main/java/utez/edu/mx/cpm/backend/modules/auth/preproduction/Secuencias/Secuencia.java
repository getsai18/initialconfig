package utez.edu.mx.cpm.backend.modules.auth.preproduction.Secuencias;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Contador atómico para generar folios correlativos (Pedido, Orden) sin depender
 * del autoincremental de la PK, ya que el folio visible forma parte del id de
 * negocio (ver decisión: código de negocio como PK de Pedido/Orden).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "secuencias")
public class Secuencia {

    @Id
    @Column(length = 40)
    private String clave;

    @Column(nullable = false)
    private Long valor;
}
