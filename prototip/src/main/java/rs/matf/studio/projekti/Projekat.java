package rs.matf.studio.projekti;

import java.math.BigDecimal;
import java.time.LocalDate;

public record Projekat(int id, int idProducenta, String naziv, String zanr, String opis, String trajanje,
                       String narucilac, String status, LocalDate datumZavrsetka,
                       BigDecimal ukupniBudzet, String valuta) {

    public boolean budzetPostavljen() {
        return ukupniBudzet.signum() > 0;
    }
}