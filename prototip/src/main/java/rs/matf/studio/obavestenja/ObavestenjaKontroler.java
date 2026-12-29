package rs.matf.studio.obavestenja;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import rs.matf.studio.nalozi.KorisnickaSesija;
import rs.matf.studio.obavestenja.Obavestenja.Obavestenje;

@RestController
@RequestMapping("/api/obavestenja")
public class ObavestenjaKontroler {

    private final Obavestenja obavestenja;
    private final KorisnickaSesija sesija;

    public ObavestenjaKontroler(Obavestenja obavestenja, KorisnickaSesija sesija) {
        this.obavestenja = obavestenja;
        this.sesija = sesija;
    }

    @GetMapping
    public List<Obavestenje> moja(HttpServletRequest zahtev) {
        return obavestenja.zaPrimaoca(sesija.zahtevaj(zahtev).id());
    }

    @PostMapping("/procitana")
    public void oznaciProcitana(HttpServletRequest zahtev) {
        obavestenja.oznaciProcitana(sesija.zahtevaj(zahtev).id());
    }
}