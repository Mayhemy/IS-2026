package rs.matf.studio.zajednicko;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ObradaGresaka {

    public record OdgovorGreske(String kod, String poruka, Map<String, String> polja) {
    }

    @ExceptionHandler(ApiGreska.class)
    public ResponseEntity<OdgovorGreske> apiGreska(ApiGreska greska) {
        return ResponseEntity.status(greska.getStatus())
                .body(new OdgovorGreske(greska.getKod(), greska.getMessage(), greska.getPolja()));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<OdgovorGreske> neispravanZahtev() {
        return ResponseEntity.badRequest()
                .body(new OdgovorGreske("NEISPRAVAN_ZAHTEV", "Podaci nisu u ispravnom formatu.", Map.of()));
    }
}