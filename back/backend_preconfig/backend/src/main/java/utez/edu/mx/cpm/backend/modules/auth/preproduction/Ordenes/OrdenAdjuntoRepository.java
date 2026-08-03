package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrdenAdjuntoRepository extends JpaRepository<OrdenAdjunto, Long> {
}
