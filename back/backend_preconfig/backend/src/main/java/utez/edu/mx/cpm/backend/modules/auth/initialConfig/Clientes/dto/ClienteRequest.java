package utez.edu.mx.cpm.backend.modules.auth.initialConfig.Clientes.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClienteRequest {
    private String id;
    @NotBlank(message = "El nombre del cliente es requerido.")
    private String nombre;
    private String vendor;
    private String informacion;
    // fechaRegistro es opcional aquí a propósito: en update() un valor en blanco
    // significa "conservar la fecha existente" (ver ClienteServiceImpl.update).
    private String fechaRegistro;
}

