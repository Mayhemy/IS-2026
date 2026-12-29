package rs.matf.studio.nalozi;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import rs.matf.studio.nalozi.ZaposleniRepozitorijum.Nalog;
import rs.matf.studio.zajednicko.ApiGreska;

@Service
public class PrijavaServis {

    private static final int DOZVOLJENO_POKUSAJA = 3;

    private final ZaposleniRepozitorijum zaposleni;
    private final BCryptPasswordEncoder enkoder = new BCryptPasswordEncoder();

    public PrijavaServis(ZaposleniRepozitorijum zaposleni) {
        this.zaposleni = zaposleni;
    }

    public Korisnik prijavi(String korisnickoIme, String lozinka) {
        if (korisnickoIme == null || korisnickoIme.isBlank() || lozinka == null || lozinka.isEmpty()) {
            throw new ApiGreska(HttpStatus.BAD_REQUEST, "PRIJAVA_NEUSPESNA", "Unesite korisnicko ime i lozinku.");
        }
        Nalog nalog = zaposleni.nadjiNalog(korisnickoIme.trim())
                .orElseThrow(() -> odbij("Pogresno korisnicko ime ili lozinka."));
        int id = nalog.korisnik().id();

        if (nalog.deaktiviran()) {
            throw odbij("Nalog je neaktivan.");
        }
        if (nalog.neuspesnePrijave() >= DOZVOLJENO_POKUSAJA) {
            throw odbij("Nalog je zakljucan. Obratite se administratoru.");
        }
        if (!enkoder.matches(lozinka, nalog.hesLozinke())) {
            if (zaposleni.uvecajNeuspesnePrijave(id) >= DOZVOLJENO_POKUSAJA) {
                throw odbij("Tri neuspesna pokusaja - nalog je zakljucan. Obratite se administratoru.");
            }
            throw odbij("Pogresno korisnicko ime ili lozinka.");
        }
        zaposleni.evidentirajPrijavu(id);
        return nalog.korisnik();
    }

    private static ApiGreska odbij(String poruka) {
        return new ApiGreska(HttpStatus.UNAUTHORIZED, "PRIJAVA_NEUSPESNA", poruka);
    }
}