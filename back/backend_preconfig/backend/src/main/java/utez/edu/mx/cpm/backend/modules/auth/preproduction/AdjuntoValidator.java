package utez.edu.mx.cpm.backend.modules.auth.preproduction;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import utez.edu.mx.cpm.backend.kernel.exceptions.AppException;

import java.util.Set;

/**
 * Reglas de adjuntos (Pedido y Orden) tal como las validaba NuevaOrdenScreen.tsx
 * en el frontend anterior: máx. 10MB por archivo, máx. 10 archivos por
 * pedido/orden, únicamente estos tipos. Antes solo se validaba en el cliente;
 * aquí se hace cumplir también en el servidor.
 */
public final class AdjuntoValidator {

    public static final long MAX_SIZE_BYTES = 10L * 1024 * 1024;
    public static final int MAX_COUNT = 10;

    private static final Set<String> ALLOWED_MIME = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml",
            "application/pdf", "text/plain",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    private static final Set<String> ALLOWED_EXT = Set.of(
            "jpg", "jpeg", "png", "webp", "gif", "svg", "pdf", "txt", "doc", "docx"
    );

    private AdjuntoValidator() {
    }

    public static void validar(MultipartFile file, long existentes) {
        if (file == null || file.isEmpty()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "El archivo adjunto está vacío.");
        }
        if (existentes + 1 > MAX_COUNT) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Máximo " + MAX_COUNT + " archivos adjuntos.");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new AppException(HttpStatus.BAD_REQUEST, "\"" + file.getOriginalFilename() + "\" supera el límite de 10MB.");
        }
        String nombre = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        String ext = nombre.contains(".") ? nombre.substring(nombre.lastIndexOf('.') + 1).toLowerCase() : "";
        boolean mimeOk = file.getContentType() != null && ALLOWED_MIME.contains(file.getContentType());
        boolean extOk = ALLOWED_EXT.contains(ext);
        if (!mimeOk || !extOk) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Tipo no permitido: \"" + nombre + "\". Usa JPG, PNG, PDF, DOCX o TXT.");
        }
    }
}
