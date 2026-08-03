package utez.edu.mx.cpm.backend.kernel.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

/** Transfiere el binario de un adjunto (Pedido u Orden) del service al controller para su descarga. */
@Getter
@Builder
@AllArgsConstructor
public class AdjuntoContenidoResponse {
    private String nombre;
    private String contentType;
    private byte[] contenido;
}
