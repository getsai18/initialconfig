package utez.edu.mx.cpm.backend.modules.auth.preproduction.Kits.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KitResponse {
    private Long id;
    private String pedidoId;
    private String nombre;
    private LocalDate fecha;
    private String status;
    private List<String> ordenIds;
}
