package utez.edu.mx.cpm.backend.modules.auth.preproduction.Secuencias;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Genera los folios visibles de Pedido y Orden reproduciendo el formato del
 * sistema anterior:
 *  - Pedido: PED-ddMMyyyyHHmmss-NNNN, contador reiniciado cada día.
 *  - Orden:  ORD-ddMMyyyy-NNNN, contador global (nunca se reinicia).
 * El incremento corre en su propia transacción (REQUIRES_NEW) con lock
 * pesimista sobre la fila del contador, para que dos altas concurrentes nunca
 * obtengan el mismo folio y el lock se libere de inmediato (no se mantiene
 * durante el resto de la creación del Pedido/Orden).
 */
@Service
@RequiredArgsConstructor
public class SecuenciaService {

    private static final DateTimeFormatter PEDIDO_FECHA = DateTimeFormatter.ofPattern("ddMMyyyy");
    private static final DateTimeFormatter PEDIDO_HORA = DateTimeFormatter.ofPattern("HHmmss");
    private static final DateTimeFormatter ORDEN_FECHA = DateTimeFormatter.ofPattern("ddMMyyyy");

    private final SecuenciaCounter secuenciaCounter;

    public String nextPedidoId() {
        LocalDateTime ahora = LocalDateTime.now();
        String claveDia = "pedido-" + ahora.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long consecutivo = secuenciaCounter.incrementar(claveDia);
        return "PED-" + ahora.format(PEDIDO_FECHA) + ahora.format(PEDIDO_HORA) + "-" + pad(consecutivo);
    }

    public String nextOrdenId() {
        long consecutivo = secuenciaCounter.incrementar("orden");
        return "ORD-" + LocalDateTime.now().format(ORDEN_FECHA) + "-" + pad(consecutivo);
    }

    private String pad(long value) {
        return String.format("%04d", value);
    }
}
