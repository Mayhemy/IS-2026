package rs.matf.studio.projekti.budzet;

import java.math.BigDecimal;
import java.time.LocalDate;

public record Faza(int id, String naziv, int redniBroj, String status, BigDecimal planiraniBudzet,
                   LocalDate planiraniPocetak, LocalDate planiraniZavrsetak, BigDecimal utroseno) {

    static final String ZAVRSENA = "Zavrsena";

    BigDecimal preostalo() {
        return planiraniBudzet.subtract(utroseno);
    }

    boolean kasni(LocalDate danas) {
        return planiraniZavrsetak != null && planiraniZavrsetak.isBefore(danas) && !status.equals(ZAVRSENA);
    }

    Faza saBudzetom(BigDecimal noviBudzet) {
        return new Faza(id, naziv, redniBroj, status, noviBudzet, planiraniPocetak, planiraniZavrsetak, utroseno);
    }

    Faza saRokom(LocalDate noviPocetak, LocalDate noviZavrsetak) {
        return new Faza(id, naziv, redniBroj, status, planiraniBudzet, noviPocetak, noviZavrsetak, utroseno);
    }

    Faza saTroskom(BigDecimal iznos) {
        return new Faza(id, naziv, redniBroj, status, planiraniBudzet, planiraniPocetak, planiraniZavrsetak,
                utroseno.add(iznos));
    }
}