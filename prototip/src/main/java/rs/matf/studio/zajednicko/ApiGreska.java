package rs.matf.studio.zajednicko;

import java.util.Map;

import org.springframework.http.HttpStatus;

public class ApiGreska extends RuntimeException {

    private final HttpStatus status;
    private final String kod;
    private final Map<String, String> polja;

    public ApiGreska(HttpStatus status, String kod, String poruka, Map<String, String> polja) {
        super(poruka);
        this.status = status;
        this.kod = kod;
        this.polja = polja;
    }

    public ApiGreska(HttpStatus status, String kod, String poruka) {
        this(status, kod, poruka, Map.of());
    }

    public static ApiGreska neispravnaPolja(Map<String, String> polja) {
        return new ApiGreska(HttpStatus.BAD_REQUEST, "NEISPRAVNA_POLJA", "Proverite oznacena polja.", polja);
    }

    public static ApiGreska nePostoji(String sta) {
        return new ApiGreska(HttpStatus.NOT_FOUND, "NE_POSTOJI", sta + " ne postoji.");
    }

    public static ApiGreska nemaPristup() {
        return new ApiGreska(HttpStatus.FORBIDDEN, "NEMA_PRISTUP", "Nemate pravo pristupa.");
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getKod() {
        return kod;
    }

    public Map<String, String> getPolja() {
        return polja;
    }
}