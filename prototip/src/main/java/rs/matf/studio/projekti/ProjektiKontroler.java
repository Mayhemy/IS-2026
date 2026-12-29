package rs.matf.studio.projekti;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import rs.matf.studio.nalozi.KorisnickaSesija;
import rs.matf.studio.nalozi.Korisnik;

@RestController
@RequestMapping("/api/projekti")
public class ProjektiKontroler {

    private final ProjekatRepozitorijum projekti;
    private final KorisnickaSesija sesija;

    public ProjektiKontroler(ProjekatRepozitorijum projekti, KorisnickaSesija sesija) {
        this.projekti = projekti;
        this.sesija = sesija;
    }

    @GetMapping
    public List<Projekat> lista(HttpServletRequest zahtev) {
        Korisnik korisnik = sesija.zahtevaj(zahtev, Korisnik.PRODUCENT, Korisnik.PROJEKTNI_MENADZER);
        return korisnik.uloga().equals(Korisnik.PRODUCENT)
                ? projekti.producentovi(korisnik.id())
                : projekti.svi();
    }
}