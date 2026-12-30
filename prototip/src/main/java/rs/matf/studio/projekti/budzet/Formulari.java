package rs.matf.studio.projekti.budzet;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class Formulari {

    private Formulari() {
    }

    public record PlanBudzeta(BigDecimal ukupniBudzet, String valuta, List<PlanFaze> faze, String razlog) {
    }

    public record PlanFaze(int idFaze, BigDecimal budzet, LocalDate pocetak, LocalDate zavrsetak) {
    }

    public record NoviTrosak(Integer idFaze, BigDecimal iznos, LocalDateTime datum, String opis,
                             boolean nastaviUzPrekoracenje, String obrazlozenje) {
    }

    public record Preraspodela(Integer izFaze, Integer uFazu, BigDecimal iznos, String razlog) {
    }

    public record IzmenaRoka(LocalDate pocetak, LocalDate zavrsetak, String razlog) {
    }
}