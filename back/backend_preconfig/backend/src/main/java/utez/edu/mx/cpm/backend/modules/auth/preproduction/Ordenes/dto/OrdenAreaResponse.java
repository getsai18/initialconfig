package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenAreaResponse {
    private Long id;
    private String areaNombre;
    private String areaColor;
    private int posicion;
    private List<OrdenAreaActividadResponse> actividades;
}
