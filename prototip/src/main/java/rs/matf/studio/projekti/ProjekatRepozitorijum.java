package rs.matf.studio.projekti;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class ProjekatRepozitorijum {

    private static final RowMapper<Projekat> PROJEKAT = (rs, i) -> new Projekat(
            rs.getInt("id_projekta"), rs.getInt("producent"), rs.getString("naziv"), rs.getString("zanr"),
            rs.getString("opis"), rs.getString("trajanje"), rs.getString("narucilac"), rs.getString("status"),
            rs.getObject("datum_zavrsetka", LocalDate.class), rs.getBigDecimal("ukupni_budzet"), rs.getString("valuta"));

    private final JdbcTemplate jdbc;

    public ProjekatRepozitorijum(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Projekat> svi() {
        return jdbc.query("SELECT * FROM projekti.projekat ORDER BY id_projekta", PROJEKAT);
    }

    public List<Projekat> producentovi(int idProducenta) {
        return jdbc.query("SELECT * FROM projekti.projekat WHERE producent = ? ORDER BY id_projekta", PROJEKAT, idProducenta);
    }

    public Optional<Projekat> nadji(int id) {
        return jdbc.query("SELECT * FROM projekti.projekat WHERE id_projekta = ?", PROJEKAT, id).stream().findFirst();
    }

    public Optional<Projekat> nadjiZaIzmenu(int id) {
        return jdbc.query("SELECT * FROM projekti.projekat WHERE id_projekta = ? FOR UPDATE", PROJEKAT, id)
                .stream().findFirst();
    }

    public void sacuvajBudzet(int id, BigDecimal ukupniBudzet, String valuta) {
        jdbc.update("UPDATE projekti.projekat SET ukupni_budzet = ?, valuta = ? WHERE id_projekta = ?",
                ukupniBudzet, valuta, id);
    }
}