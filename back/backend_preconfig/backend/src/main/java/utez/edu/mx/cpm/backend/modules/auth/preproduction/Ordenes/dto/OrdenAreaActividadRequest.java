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
public class OrdenAreaActividadRequest {
    private String actividadNombre;
    /** radio | checkbox | texto. Si se omite, se resuelve contra el catálogo por actividadNombre. */
    private String tipo;
    private List<String> selectedOptions;
}
