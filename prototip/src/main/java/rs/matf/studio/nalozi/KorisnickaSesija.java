package rs.matf.studio.nalozi;

import java.util.Arrays;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import rs.matf.studio.zajednicko.ApiGreska;

@Component
public class KorisnickaSesija {

    private static final String KLJUC = "idKorisnika";

    private final ZaposleniRepozitorijum zaposleni;

    public KorisnickaSesija(ZaposleniRepozitorijum zaposleni) {
        this.zaposleni = zaposleni;
    }

    public void otvori(HttpServletRequest zahtev, Korisnik korisnik) {
        zahtev.getSession(true);
        zahtev.changeSessionId();
        zahtev.getSession().setAttribute(KLJUC, korisnik.id());
    }

    public void zatvori(HttpServletRequest zahtev) {
        HttpSession sesija = zahtev.getSession(false);
        if (sesija != null) {
            sesija.invalidate();
        }
    }

    public Korisnik zahtevaj(HttpServletRequest zahtev, String... uloge) {
        HttpSession sesija = zahtev.getSession(false);
        Integer id = sesija == null ? null : (Integer) sesija.getAttribute(KLJUC);
        Korisnik korisnik = id == null ? null : zaposleni.nadjiAktivnog(id).orElse(null);
        if (korisnik == null) {
            throw new ApiGreska(HttpStatus.UNAUTHORIZED, "NIJE_PRIJAVLJEN", "Prijavite se na sistem.");
        }
        if (uloge.length > 0 && !Arrays.asList(uloge).contains(korisnik.uloga())) {
            throw ApiGreska.nemaPristup();
        }
        return korisnik;
    }
}