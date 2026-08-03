package utez.edu.mx.cpm.backend.modules.auth.preproduction;

/**
 * Replica generarOrdenInternalCode/disciplinaAbrev/tipoSolicitudLimpio de
 * helpers.ts (la versión vigente en el frontend anterior, resuelta por Vite
 * antes que helpers.js): código interno = {displayId}-{DISCIPLINA}-{TipoSolicitud}.
 */
public final class CodigoOrdenGenerator {

    private CodigoOrdenGenerator() {
    }

    public static String buildCode(String displayId, String disciplina, String tipoSolicitud) {
        return displayId + "-" + abreviarDisciplina(disciplina) + "-" + limpiarTipoSolicitud(tipoSolicitud);
    }

    private static String abreviarDisciplina(String raw) {
        String value = (raw == null ? "" : raw).trim().toUpperCase().replaceAll("\\s", "");
        return value.isEmpty() ? "???" : value;
    }

    private static String limpiarTipoSolicitud(String raw) {
        if (raw == null || raw.trim().isEmpty()) {
            return "-";
        }
        StringBuilder result = new StringBuilder();
        boolean capitalizeNext = true;
        for (char c : raw.trim().toCharArray()) {
            if (Character.isWhitespace(c)) {
                capitalizeNext = true;
                continue;
            }
            result.append(capitalizeNext ? Character.toUpperCase(c) : c);
            capitalizeNext = false;
        }
        return result.toString();
    }
}
