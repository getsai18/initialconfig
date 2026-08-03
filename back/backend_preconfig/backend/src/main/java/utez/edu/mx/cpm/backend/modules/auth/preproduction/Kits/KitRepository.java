package utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface KitRepository extends JpaRepository<Kit, Long> {

    List<Kit> findByPedido_IdOrderByIdAsc(String pedidoId);

    long countByPedido_Id(String pedidoId);
}
