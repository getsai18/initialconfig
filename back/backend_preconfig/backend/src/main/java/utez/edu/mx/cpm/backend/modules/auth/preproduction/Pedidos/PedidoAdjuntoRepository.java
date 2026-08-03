package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PedidoAdjuntoRepository extends JpaRepository<PedidoAdjunto, Long> {
}
