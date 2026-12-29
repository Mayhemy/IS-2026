package rs.matf.studio.nalozi;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class PrijavaKontroler {

    public record PodaciZaPrijavu(String korisnickoIme, String lozinka) {
    }

    private final PrijavaServis prijava;
    private final KorisnickaSesija sesija;

    public PrijavaKontroler(PrijavaServis prijava, KorisnickaSesija sesija) {
        this.prijava = prijava;
        this.sesija = sesija;
    }

    @PostMapping("/prijava")
    public Korisnik prijavi(@RequestBody PodaciZaPrijavu podaci, HttpServletRequest zahtev) {
        Korisnik korisnik = prijava.prijavi(podaci.korisnickoIme(), podaci.lozinka());
        sesija.otvori(zahtev, korisnik);
        return korisnik;
    }

    @PostMapping("/odjava")
    public void odjavi(HttpServletRequest zahtev) {
        sesija.zatvori(zahtev);
    }

    @GetMapping("/korisnik")
    public Korisnik prijavljeni(HttpServletRequest zahtev) {
        return sesija.zahtevaj(zahtev);
    }
}