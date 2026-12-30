package rs.matf.studio.projekti.budzet;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import rs.matf.studio.projekti.Projekat;
import rs.matf.studio.projekti.budzet.Formulari.IzmenaRoka;
import rs.matf.studio.projekti.budzet.Formulari.NoviTrosak;
import rs.matf.studio.projekti.budzet.Formulari.PlanBudzeta;
import rs.matf.studio.projekti.budzet.Formulari.PlanFaze;
import rs.matf.studio.projekti.budzet.Formulari.Preraspodela;
import rs.matf.studio.zajednicko.Format;

final class PravilaBudzeta {

    static final Set<String> VALUTE = Set.of("EUR", "RSD", "USD");

    private static final BigDecimal GRANICA_UPOZORENJA = new BigDecimal("0.80");
    private static final BigDecimal NAJVECI_IZNOS = new BigDecimal("1000000000000");
    private static final String OBAVEZNO = "Obavezno polje.";

    private PravilaBudzeta() {
    }

    static Map<String, String> proveriPlan(PlanBudzeta plan, Projekat projekat, List<Faza> faze) {
        Map<String, String> greske = new LinkedHashMap<>();

        boolean ukupniIspravan = proveriIznos(greske, "ukupniBudzet", plan.ukupniBudzet());
        if (ukupniIspravan && plan.ukupniBudzet().signum() <= 0) {
            greske.put("ukupniBudzet", "Ukupni budzet mora biti veci od nule.");
            ukupniIspravan = false;
        }
        BigDecimal utroseno = faze.stream().map(Faza::utroseno).reduce(BigDecimal.ZERO, BigDecimal::add);
        String valuta = projekat.valuta();
        if (plan.valuta() == null || !VALUTE.contains(plan.valuta())) {
            greske.put("valuta", "Izaberite valutu.");
        } else if (utroseno.signum() != 0 && !plan.valuta().equals(projekat.valuta())) {
            greske.put("valuta", "Valuta se ne moze menjati jer projekat vec ima troskove.");
        } else {
            valuta = plan.valuta();
        }

        BigDecimal zbir = BigDecimal.ZERO;
        List<Faza> planirane = new ArrayList<>();
        for (Faza faza : faze) {
            String budzet = polje(faza, "budzet");
            PlanFaze planFaze = planZa(plan, faza.id());
            if (planFaze == null) {
                greske.put(budzet, "Nedostaje plan za fazu " + faza.naziv() + ".");
                continue;
            }
            if (proveriIznos(greske, budzet, planFaze.budzet())) {
                zbir = zbir.add(planFaze.budzet());
                if (planFaze.budzet().signum() < 0) {
                    greske.put(budzet, "Budzet faze ne moze biti negativan.");
                } else if (planFaze.budzet().compareTo(faza.utroseno()) < 0
                        && planFaze.budzet().compareTo(faza.planiraniBudzet()) < 0) {
                    greske.put(budzet, "Budzet ne moze biti manji od vec utrosenih "
                            + Format.novac(faza.utroseno(), valuta) + ".");
                }
            }
            proveriDatume(greske, polje(faza, "pocetak"), planFaze.pocetak(), polje(faza, "zavrsetak"), planFaze.zavrsetak());
            planirane.add(faza.saRokom(planFaze.pocetak(), planFaze.zavrsetak()));
        }
        if (ukupniIspravan && zbir.compareTo(plan.ukupniBudzet()) > 0) {
            greske.put("ukupniBudzet", "Zbir budzeta faza (" + Format.novac(zbir, valuta)
                    + ") veci je od ukupnog budzeta.");
        }
        for (int i = 1; i < planirane.size(); i++) {
            Faza prethodna = planirane.get(i - 1);
            Faza faza = planirane.get(i);
            if (prethodna.planiraniZavrsetak() != null && faza.planiraniPocetak() != null
                    && !faza.planiraniPocetak().isAfter(prethodna.planiraniZavrsetak())) {
                greske.putIfAbsent(polje(faza, "pocetak"), "Faza mora poceti posle zavrsetka faze " + prethodna.naziv() + ".");
            }
        }
        if (projekat.budzetPostavljen()) {
            proveriTekst(greske, "razlog", plan.razlog());
        }
        return greske;
    }

    static Map<String, String> proveriTrosak(NoviTrosak trosak, Faza faza, String valuta, LocalDateTime sada) {
        Map<String, String> greske = new LinkedHashMap<>();
        if (faza == null) {
            greske.put("idFaze", "Izaberite fazu.");
        }
        if (proveriIznos(greske, "iznos", trosak.iznos())) {
            if (trosak.iznos().signum() == 0) {
                greske.put("iznos", "Iznos ne moze biti nula.");
            } else if (faza != null && trosak.iznos().signum() < 0 && faza.utroseno().add(trosak.iznos()).signum() < 0) {
                greske.put("iznos", "Korekcija ne moze biti veca od utrosenih " + Format.novac(faza.utroseno(), valuta) + ".");
            }
        }
        if (trosak.datum() == null) {
            greske.put("datum", OBAVEZNO);
        } else if (trosak.datum().isAfter(sada)) {
            greske.put("datum", "Datum troska ne moze biti u buducnosti.");
        }
        proveriTekst(greske, "opis", trosak.opis());
        if (trosak.nastaviUzPrekoracenje()) {
            proveriTekst(greske, "obrazlozenje", trosak.obrazlozenje());
        }
        return greske;
    }

    static boolean prekoracuje(Faza faza, BigDecimal iznos) {
        return iznos.signum() > 0 && iznos.compareTo(faza.preostalo()) > 0;
    }

    static Map<String, String> proveriPreraspodelu(Preraspodela preraspodela, Faza iz, Faza u, String valuta) {
        Map<String, String> greske = new LinkedHashMap<>();
        if (iz == null) {
            greske.put("izFaze", "Izaberite fazu.");
        }
        if (u == null) {
            greske.put("uFazu", "Izaberite fazu.");
        } else if (iz != null && iz.id() == u.id()) {
            greske.put("uFazu", "Izaberite drugu fazu.");
        }
        if (proveriIznos(greske, "iznos", preraspodela.iznos())) {
            if (preraspodela.iznos().signum() <= 0) {
                greske.put("iznos", "Iznos mora biti veci od nule.");
            } else if (iz != null && preraspodela.iznos().compareTo(iz.preostalo()) > 0) {
                greske.put("iznos", "Iz faze " + iz.naziv() + " moze se preneti najvise "
                        + Format.novac(iz.preostalo().max(BigDecimal.ZERO), valuta) + ".");
            }
        }
        proveriTekst(greske, "razlog", preraspodela.razlog());
        return greske;
    }

    static Map<String, String> proveriRok(IzmenaRoka izmena, Faza faza, List<Faza> faze) {
        Map<String, String> greske = new LinkedHashMap<>();
        if (proveriDatume(greske, "pocetak", izmena.pocetak(), "zavrsetak", izmena.zavrsetak())) {
            if (izmena.pocetak().equals(faza.planiraniPocetak()) && izmena.zavrsetak().equals(faza.planiraniZavrsetak())) {
                greske.put("zavrsetak", "Novi rok je isti kao postojeci.");
            }
            for (Faza druga : faze) {
                if (druga.redniBroj() < faza.redniBroj() && druga.planiraniZavrsetak() != null
                        && !izmena.pocetak().isAfter(druga.planiraniZavrsetak())) {
                    greske.put("pocetak", sukob(druga));
                }
                if (druga.redniBroj() > faza.redniBroj() && druga.planiraniPocetak() != null
                        && !izmena.zavrsetak().isBefore(druga.planiraniPocetak())) {
                    greske.putIfAbsent("zavrsetak", sukob(druga));
                }
            }
        }
        proveriTekst(greske, "razlog", izmena.razlog());
        return greske;
    }

    static List<Upozorenje> upozorenja(Faza faza, LocalDate danas) {
        List<Upozorenje> upozorenja = new ArrayList<>();
        if (faza.utroseno().compareTo(faza.planiraniBudzet()) > 0) {
            upozorenja.add(new Upozorenje(Upozorenje.Vrsta.BUDZET_PREKORACEN,
                    "Budzet faze " + faza.naziv() + " je prekoracen."));
        } else if (faza.utroseno().compareTo(faza.planiraniBudzet().multiply(GRANICA_UPOZORENJA)) > 0) {
            upozorenja.add(new Upozorenje(Upozorenje.Vrsta.BUDZET_PRI_KRAJU,
                    "Utroseno je vise od 80% budzeta faze " + faza.naziv() + "."));
        }
        if (faza.kasni(danas)) {
            upozorenja.add(new Upozorenje(Upozorenje.Vrsta.ROK_PROBIJEN,
                    "Faza " + faza.naziv() + " kasni: rok je bio " + Format.datum(faza.planiraniZavrsetak())));
        }
        return upozorenja;
    }

    static PlanFaze planZa(PlanBudzeta plan, int idFaze) {
        return plan.faze() == null ? null
                : plan.faze().stream().filter(p -> p.idFaze() == idFaze).findFirst().orElse(null);
    }

    private static String polje(Faza faza, String naziv) {
        return "faza-" + faza.id() + "-" + naziv;
    }

    private static String sukob(Faza druga) {
        return "Rok se preklapa sa fazom " + druga.naziv() + " ("
                + Format.period(druga.planiraniPocetak(), druga.planiraniZavrsetak()) + ").";
    }

    private static boolean proveriIznos(Map<String, String> greske, String polje, BigDecimal iznos) {
        if (iznos == null) {
            greske.put(polje, OBAVEZNO);
        } else if (iznos.stripTrailingZeros().scale() > 2) {
            greske.put(polje, "Najvise dve decimale.");
        } else if (iznos.abs().compareTo(NAJVECI_IZNOS) >= 0) {
            greske.put(polje, "Iznos je prevelik.");
        } else {
            return true;
        }
        return false;
    }

    private static boolean proveriDatume(Map<String, String> greske, String poljePocetka, LocalDate pocetak,
                                         String poljeZavrsetka, LocalDate zavrsetak) {
        if (pocetak == null) {
            greske.put(poljePocetka, OBAVEZNO);
        }
        if (zavrsetak == null) {
            greske.put(poljeZavrsetka, OBAVEZNO);
        }
        if (pocetak == null || zavrsetak == null) {
            return false;
        }
        if (zavrsetak.isBefore(pocetak)) {
            greske.put(poljeZavrsetka, "Zavrsetak ne moze biti pre pocetka.");
            return false;
        }
        return true;
    }

    private static void proveriTekst(Map<String, String> greske, String polje, String tekst) {
        if (tekst == null || tekst.isBlank()) {
            greske.put(polje, OBAVEZNO);
        }
    }
}