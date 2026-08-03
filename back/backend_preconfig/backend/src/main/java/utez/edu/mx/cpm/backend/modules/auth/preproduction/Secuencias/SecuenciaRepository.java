package utez.edu.mx.cpm.backend.modules.auth.preproduction.Secuencias;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SecuenciaRepository extends JpaRepository<Secuencia, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Secuencia s where s.clave = :clave")
    Optional<Secuencia> findByClaveForUpdate(String clave);
}
