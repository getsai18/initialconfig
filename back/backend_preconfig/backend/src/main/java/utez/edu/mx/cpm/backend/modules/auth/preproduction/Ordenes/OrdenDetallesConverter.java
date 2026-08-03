package utez.edu.mx.cpm.backend.modules.auth.preproduction.Ordenes;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import tools.jackson.databind.ObjectMapper;

/**
 * Serializa Orden.detalles a/desde la columna JSON `ordenes.detalles`. Usa un
 * ObjectMapper propio (no el bean de Spring) para no depender del format
 * mapper que Hibernate resolvería automáticamente para @JdbcTypeCode(JSON) —
 * el classpath tiene tanto Jackson 3 (tools.jackson, usado por Hibernate 7 y
 * por JacksonConfig) como Jackson clásico en scope runtime (lo trae
 * jjwt-jackson), y dejar la resolución implícita es innecesariamente frágil.
 */
@Converter
public class OrdenDetallesConverter implements AttributeConverter<OrdenDetalles, String> {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    @Override
    public String convertToDatabaseColumn(OrdenDetalles attribute) {
        return attribute == null ? null : MAPPER.writeValueAsString(attribute);
    }

    @Override
    public OrdenDetalles convertToEntityAttribute(String dbData) {
        return dbData == null || dbData.isBlank() ? null : MAPPER.readValue(dbData, OrdenDetalles.class);
    }
}
