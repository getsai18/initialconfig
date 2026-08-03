package utez.edu.mx.cpm.backend.modules.auth.preproduction.Pedidos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/** No incluye el binario — se descarga aparte vía el endpoint de contenido. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PedidoAdjuntoResponse {
    private Long id;
    private String nombre;
    private String contentType;
    private long tamano;
    private LocalDateTime fechaCreacion;
}
