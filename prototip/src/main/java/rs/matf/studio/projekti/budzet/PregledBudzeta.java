package rs.matf.studio.projekti.budzet;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import rs.matf.studio.projekti.Projekat;

public record PregledBudzeta(Projekat projekat, BigDecimal utroseno, BigDecimal preostalo, BigDecimal nerasporedjeno,
                             List<StanjeFaze> faze, List<Trosak> troskovi, List<Izmena> izmene) {

    public record StanjeFaze(Faza faza, BigDecimal preostalo, List<Upozorenje> upozorenja) {
    }

    public record Trosak(int id, String faza, BigDecimal iznos, LocalDateTime datum, String opis) {
    }

    public record Izmena(LocalDateTime datum, String autor, String faza, String opis) {
    }
}