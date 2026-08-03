package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos;

import java.time.LocalDate;

/** Proyección de la consulta agregada Cliente + Pedido usada por /clientes-resumen. */
public interface ClienteResumenProjection {
    String getId();
    String getNombre();
    String getVendor();
    String getInformacion();
    Long getTotalPedidos();
    LocalDate getUltimoPedido();
}
