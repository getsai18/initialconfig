package utez.edu.mx.cpm.backend.modules.auth.initialConfig.Clientes;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, String> {
    /** Excluye clientes con estado='eliminado' de los listados (findById los sigue trayendo). */
    @Query("select c from Cliente c where lower(c.estado) <> 'eliminado' " +
            "and (:q is null or lower(c.nombre) like lower(concat('%', :q, '%')) or lower(c.vendor) like lower(concat('%', :q, '%')))")
    Page<Cliente> findActivos(@Param("q") String q, Pageable pageable);
}

