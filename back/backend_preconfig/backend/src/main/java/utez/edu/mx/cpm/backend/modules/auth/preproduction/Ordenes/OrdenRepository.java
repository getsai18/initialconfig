package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrdenRepository extends JpaRepository<Orden, String> {

    List<Orden> findByPedido_IdOrderByIdAsc(String pedidoId);

    List<Orden> findByKit_IdOrderByIdAsc(Long kitId);

    long countByPedido_Id(String pedidoId);

    long countByKit_Id(Long kitId);

    long countByStatus(String status);

    List<Orden> findTop8ByOrderByFechaCreacionDesc();
}
