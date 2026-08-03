package utez.edu.mx.cpm.backend.modules.auth.preproduction.Secuencias;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Bean separado de {@link SecuenciaService} a propósito: @Transactional solo
 * funciona a través del proxy de Spring, y una auto-invocación (this.metodo())
 * dentro de la misma clase lo saltaría, dejando el incremento sin transacción
 * ni lock real.
 */
@Component
@RequiredArgsConstructor
public class SecuenciaCounter {

    private final SecuenciaRepository secuenciaRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public long incrementar(String clave) {
        Secuencia secuencia = secuenciaRepository.findByClaveForUpdate(clave)
                .orElseGet(() -> Secuencia.builder().clave(clave).valor(0L).build());
        secuencia.setValor(secuencia.getValor() + 1);
        secuenciaRepository.save(secuencia);
        return secuencia.getValor();
    }
}
