package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenAdjuntoResponse {
    private Long id;
    private String nombre;
    private String contentType;
    private long tamano;
    private LocalDateTime fechaCreacion;
}
