package rs.matf.studio.projekti.budzet;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import rs.matf.studio.nalozi.Korisnik;
import rs.matf.studio.obavestenja.SlanjeObavestenja;
import rs.matf.studio.projekti.Projekat;
import rs.matf.studio.projekti.ProjekatRepozitorijum;
import rs.matf.studio.projekti.budzet.Formulari.IzmenaRoka;
import rs.matf.studio.projekti.budzet.Formulari.NoviTrosak;
import rs.matf.studio.projekti.budzet.Formulari.PlanBudzeta;
import rs.matf.studio.projekti.budzet.Formulari.PlanFaze;
import rs.matf.studio.projekti.budzet.Formulari.Preraspodela;
import rs.matf.studio.projekti.budzet.PregledBudzeta.StanjeFaze;
import rs.matf.studio.zajednicko.ApiGreska;
import rs.matf.studio.zajednicko.Format;

@Service
public class BudzetServis {

    private final ProjekatRepozitorijum projekti;
    private final BudzetRepozitorijum budzet;
    private final SlanjeObavestenja obavestenja;

    public BudzetServis(ProjekatRepozitorijum projekti, BudzetRepozitorijum budzet, SlanjeObavestenja obavestenja) {
        this.projekti = projekti;
        this.budzet = budzet;
        this.obavestenja = obavestenja;
    }

    @Transactional(readOnly = true)
    public PregledBudzeta pregled(int idProjekta, Korisnik producent) {
        return napraviPregled(proveriVlasnika(projekti.nadji(idProjekta).orElse(null), producent));
    }

    @Transactional
    public PregledBudzeta planiraj(int idProjekta, PlanBudzeta plan, Korisnik producent) {
        Projekat projekat = projekatZaIzmenu(idProjekta, producent);
        List<Faza> faze = budzet.faze(idProjekta);
        baciAkoImaGresaka(PravilaBudzeta.proveriPlan(plan, projekat, faze));

        boolean prviPut = !projekat.budzetPostavljen();
        String razlog = prviPut ? "" : razlog(plan.razlog());
        String valuta = plan.valuta();

        boolean novaValuta = !valuta.equals(projekat.valuta());
        if (novaValuta || plan.ukupniBudzet().compareTo(projekat.ukupniBudzet()) != 0) {
            projekti.sacuvajBudzet(idProjekta, plan.ukupniBudzet(), valuta);
            String novi = Format.novac(plan.ukupniBudzet(), valuta);
            budzet.zabeleziIzmenuProjekta(idProjekta, producent.id(), prviPut
                    ? "Postavljen ukupni budzet: " + novi + "."
                    : "Ukupni budzet: " + Format.novac(projekat.ukupniBudzet(), projekat.valuta()) + " → " + novi + "." + razlog);
        }

        List<String> promenjeniRokovi = new ArrayList<>();
        for (Faza stara : faze) {
            PlanFaze planFaze = PravilaBudzeta.planZa(plan, stara.id());
            Faza nova = stara.saBudzetom(planFaze.budzet()).saRokom(planFaze.pocetak(), planFaze.zavrsetak());
            boolean noviBudzet = nova.planiraniBudzet().compareTo(stara.planiraniBudzet()) != 0;
            boolean noviRok = promenjenRok(stara, nova);
            if (!noviBudzet && !noviRok) {
                continue;
            }
            budzet.sacuvajPlanFaze(nova);
            List<String> opis = new ArrayList<>();
            if (noviBudzet) {
                opis.add(opisBudzeta(stara, nova, valuta));
            }
            if (noviRok) {
                opis.add(opisRoka(stara, nova));
                promenjeniRokovi.add(nova.naziv() + ": " + Format.period(nova.planiraniPocetak(), nova.planiraniZavrsetak()));
            }
            budzet.zabeleziIzmenuFaze(stara.id(), producent.id(), String.join(" ", opis) + razlog);
        }
        if (!promenjeniRokovi.isEmpty()) {
            obavestenja.obavestiMenadzere(idProjekta,
                    projekat.naziv() + (prviPut ? ": postavljeni rokovi faza" : ": promenjeni rokovi faza"),
                    String.join(" ", promenjeniRokovi) + razlog);
        }
        return napraviPregled(projekti.nadji(idProjekta).orElseThrow());
    }

    public record EvidentiranTrosak(PregledBudzeta pregled, List<Upozorenje> upozorenja) {
    }

    @Transactional
    public EvidentiranTrosak dodajTrosak(int idProjekta, NoviTrosak trosak, Korisnik producent) {
        Projekat projekat = projekatZaIzmenu(idProjekta, producent);
        proveriDaPostojiBudzet(projekat);
        Faza faza = nadjiFazu(budzet.faze(idProjekta), trosak.idFaze());
        baciAkoImaGresaka(PravilaBudzeta.proveriTrosak(trosak, faza, projekat.valuta(), LocalDateTime.now()));

        boolean prekoracuje = PravilaBudzeta.prekoracuje(faza, trosak.iznos());
        if (prekoracuje && !trosak.nastaviUzPrekoracenje()) {
            throw new ApiGreska(HttpStatus.CONFLICT, "BUDZET_PREKORACEN", "Trosak od "
                    + Format.novac(trosak.iznos(), projekat.valuta()) + " premasuje preostala sredstva faze " + faza.naziv()
                    + " (" + Format.novac(faza.preostalo().max(BigDecimal.ZERO), projekat.valuta()) + ").");
        }
        budzet.dodajTrosak(trosak);
        if (prekoracuje) {
            budzet.zabeleziIzmenuFaze(faza.id(), producent.id(), "Prekoracen budzet troskom od "
                    + Format.novac(trosak.iznos(), projekat.valuta()) + ". Obrazlozenje: " + trosak.obrazlozenje().trim());
        }
        List<Upozorenje> upozorenja = trosak.iznos().signum() < 0
                ? List.of()
                : PravilaBudzeta.upozorenja(faza.saTroskom(trosak.iznos()), LocalDate.now());
        return new EvidentiranTrosak(napraviPregled(projekat), upozorenja);
    }

    @Transactional
    public PregledBudzeta preraspodeli(int idProjekta, Preraspodela preraspodela, Korisnik producent) {
        Projekat projekat = projekatZaIzmenu(idProjekta, producent);
        proveriDaPostojiBudzet(projekat);
        List<Faza> faze = budzet.faze(idProjekta);
        Faza iz = nadjiFazu(faze, preraspodela.izFaze());
        Faza u = nadjiFazu(faze, preraspodela.uFazu());
        String valuta = projekat.valuta();
        baciAkoImaGresaka(PravilaBudzeta.proveriPreraspodelu(preraspodela, iz, u, valuta));

        String iznos = Format.novac(preraspodela.iznos(), valuta);
        String razlog = razlog(preraspodela.razlog());
        Faza novaIz = iz.saBudzetom(iz.planiraniBudzet().subtract(preraspodela.iznos()));
        Faza novaU = u.saBudzetom(u.planiraniBudzet().add(preraspodela.iznos()));
        budzet.sacuvajPlanFaze(novaIz);
        budzet.sacuvajPlanFaze(novaU);
        budzet.zabeleziIzmenuFaze(iz.id(), producent.id(), "Preneto " + iznos + " u fazu " + u.naziv() + ". "
                + opisBudzeta(iz, novaIz, valuta) + razlog);
        budzet.zabeleziIzmenuFaze(u.id(), producent.id(), "Preneto " + iznos + " iz faze " + iz.naziv() + ". "
                + opisBudzeta(u, novaU, valuta) + razlog);
        return napraviPregled(projekat);
    }

    @Transactional
    public PregledBudzeta izmeniRok(int idFaze, IzmenaRoka izmena, Korisnik producent) {
        int idProjekta = budzet.projekatFaze(idFaze).orElseThrow(() -> ApiGreska.nePostoji("Faza"));
        Projekat projekat = projekatZaIzmenu(idProjekta, producent);
        List<Faza> faze = budzet.faze(idProjekta);
        Faza stara = nadjiFazu(faze, idFaze);
        baciAkoImaGresaka(PravilaBudzeta.proveriRok(izmena, stara, faze));

        Faza nova = stara.saRokom(izmena.pocetak(), izmena.zavrsetak());
        String opis = opisRoka(stara, nova) + razlog(izmena.razlog());
        budzet.sacuvajPlanFaze(nova);
        budzet.zabeleziIzmenuFaze(idFaze, producent.id(), opis);
        obavestenja.obavestiMenadzere(idProjekta, projekat.naziv() + ": promenjen rok faze " + stara.naziv(), opis);
        return napraviPregled(projekat);
    }

    private PregledBudzeta napraviPregled(Projekat projekat) {
        LocalDate danas = LocalDate.now();
        List<Faza> faze = budzet.faze(projekat.id());
        BigDecimal utroseno = faze.stream().map(Faza::utroseno).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal rasporedjeno = faze.stream().map(Faza::planiraniBudzet).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new PregledBudzeta(projekat, utroseno, projekat.ukupniBudzet().subtract(utroseno),
                projekat.ukupniBudzet().subtract(rasporedjeno),
                faze.stream().map(f -> new StanjeFaze(f, f.preostalo(), PravilaBudzeta.upozorenja(f, danas))).toList(),
                budzet.troskovi(projekat.id()), budzet.izmene(projekat.id()));
    }

    private Projekat projekatZaIzmenu(int idProjekta, Korisnik producent) {
        return proveriVlasnika(projekti.nadjiZaIzmenu(idProjekta).orElse(null), producent);
    }

    private static Projekat proveriVlasnika(Projekat projekat, Korisnik producent) {
        if (projekat == null) {
            throw ApiGreska.nePostoji("Projekat");
        }
        if (projekat.idProducenta() != producent.id()) {
            throw ApiGreska.nemaPristup();
        }
        return projekat;
    }

    private static void proveriDaPostojiBudzet(Projekat projekat) {
        if (!projekat.budzetPostavljen()) {
            throw new ApiGreska(HttpStatus.CONFLICT, "BUDZET_NIJE_POSTAVLJEN", "Prvo isplanirajte budzet projekta.");
        }
    }

    private static Faza nadjiFazu(List<Faza> faze, Integer idFaze) {
        return faze.stream().filter(f -> Objects.equals(f.id(), idFaze)).findFirst().orElse(null);
    }

    private static void baciAkoImaGresaka(Map<String, String> greske) {
        if (!greske.isEmpty()) {
            throw ApiGreska.neispravnaPolja(greske);
        }
    }

    private static boolean promenjenRok(Faza stara, Faza nova) {
        return !Objects.equals(stara.planiraniPocetak(), nova.planiraniPocetak())
                || !Objects.equals(stara.planiraniZavrsetak(), nova.planiraniZavrsetak());
    }

    private static String opisBudzeta(Faza stara, Faza nova, String valuta) {
        return "Budzet: " + Format.novac(stara.planiraniBudzet(), valuta) + " → "
                + Format.novac(nova.planiraniBudzet(), valuta) + ".";
    }

    private static String opisRoka(Faza stara, Faza nova) {
        String novi = Format.period(nova.planiraniPocetak(), nova.planiraniZavrsetak());
        return stara.planiraniPocetak() == null && stara.planiraniZavrsetak() == null
                ? "Rok: " + novi
                : "Rok: " + Format.period(stara.planiraniPocetak(), stara.planiraniZavrsetak()) + " → " + novi;
    }

    private static String razlog(String tekst) {
        return " Razlog: " + tekst.trim();
    }
}