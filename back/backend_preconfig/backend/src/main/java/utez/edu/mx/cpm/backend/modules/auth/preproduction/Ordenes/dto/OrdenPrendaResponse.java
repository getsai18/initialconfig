package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenPrendaResponse {
    private Long id;
    private String nombre;
    private String genero;
    private String talla;
    private int cantidad;
}
