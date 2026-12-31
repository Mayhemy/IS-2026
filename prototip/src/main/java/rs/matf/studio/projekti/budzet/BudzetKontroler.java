package rs.matf.studio.projekti.budzet;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import rs.matf.studio.nalozi.KorisnickaSesija;
import rs.matf.studio.nalozi.Korisnik;
import rs.matf.studio.projekti.budzet.BudzetServis.EvidentiranTrosak;
import rs.matf.studio.projekti.budzet.Formulari.IzmenaRoka;
import rs.matf.studio.projekti.budzet.Formulari.NoviTrosak;
import rs.matf.studio.projekti.budzet.Formulari.PlanBudzeta;
import rs.matf.studio.projekti.budzet.Formulari.Preraspodela;

@RestController
@RequestMapping("/api")
public class BudzetKontroler {

    private final BudzetServis servis;
    private final KorisnickaSesija sesija;

    public BudzetKontroler(BudzetServis servis, KorisnickaSesija sesija) {
        this.servis = servis;
        this.sesija = sesija;
    }

    @GetMapping("/projekti/{id}/budzet")
    public PregledBudzeta pregled(@PathVariable int id, HttpServletRequest zahtev) {
        return servis.pregled(id, producent(zahtev));
    }

    @PutMapping("/projekti/{id}/budzet")
    public PregledBudzeta planiraj(@PathVariable int id, @RequestBody PlanBudzeta plan, HttpServletRequest zahtev) {
        return servis.planiraj(id, plan, producent(zahtev));
    }

    @PostMapping("/projekti/{id}/troskovi")
    public EvidentiranTrosak dodajTrosak(@PathVariable int id, @RequestBody NoviTrosak trosak, HttpServletRequest zahtev) {
        return servis.dodajTrosak(id, trosak, producent(zahtev));
    }

    @PostMapping("/projekti/{id}/preraspodele")
    public PregledBudzeta preraspodeli(@PathVariable int id, @RequestBody Preraspodela preraspodela, HttpServletRequest zahtev) {
        return servis.preraspodeli(id, preraspodela, producent(zahtev));
    }

    @PutMapping("/faze/{id}/rok")
    public PregledBudzeta izmeniRok(@PathVariable int id, @RequestBody IzmenaRoka izmena, HttpServletRequest zahtev) {
        return servis.izmeniRok(id, izmena, producent(zahtev));
    }

    private Korisnik producent(HttpServletRequest zahtev) {
        return sesija.zahtevaj(zahtev, Korisnik.PRODUCENT);
    }
}