package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrdenPrendaRequest {
    @NotBlank(message = "El nombre de la prenda es requerido.")
    private String nombre;
    @NotBlank(message = "El género de la prenda es requerido.")
    private String genero;
    @NotBlank(message = "La talla es requerida.")
    private String talla;
    @NotNull(message = "La cantidad es requerida.")
    @Min(value = 1, message = "La cantidad debe ser un entero entre 1 y 999.")
    @Max(value = 999, message = "La cantidad debe ser un entero entre 1 y 999.")
    private Integer cantidad;
}
