package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenResponse {
    private String id;
    private String code;
    private String pedidoId;
    private Long kitId;
    private String status;
    private String disciplina;
    private String categoria;
    private String tipoSolicitud;
    private String tipoDiseno;
    private String observaciones;
    private List<OrdenAreaResponse> areas;
    private List<OrdenPrendaResponse> clothes;
    private int totalPiezas;
    private LocalDateTime fechaCreacion;
}
