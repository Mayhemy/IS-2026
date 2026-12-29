package rs.matf.studio.obavestenja;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import rs.matf.studio.nalozi.Korisnik;

@Service
public class Obavestenja implements SlanjeObavestenja {

    public record Obavestenje(int id, String naslov, String tekst, LocalDateTime datumSlanja, boolean procitano) {
    }

    private final JdbcTemplate jdbc;

    public Obavestenja(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public int obavestiMenadzere(int idProjekta, String naslov, String tekst) {
        return jdbc.update("INSERT INTO korisnici.obavestenje (primalac, naslov, tekst) "
                + "SELECT DISTINCT z.id_zaposlenog, ?, ? "
                + "FROM projekti.clan_produkcionog_tima c JOIN korisnici.zaposleni z ON z.id_zaposlenog = c.zaposleni "
                + "WHERE c.projekat = ? AND c.datum_napustanja IS NULL AND z.uloga = ? AND NOT z.deaktiviran_nalog",
                naslov, tekst, idProjekta, Korisnik.PROJEKTNI_MENADZER);
    }

    public List<Obavestenje> zaPrimaoca(int idPrimaoca) {
        return jdbc.query("SELECT * FROM korisnici.obavestenje WHERE primalac = ? ORDER BY datum_slanja DESC, id_obavestenja DESC",
                (rs, i) -> new Obavestenje(rs.getInt("id_obavestenja"), rs.getString("naslov"), rs.getString("tekst"),
                        rs.getObject("datum_slanja", LocalDateTime.class), rs.getBoolean("procitano")),
                idPrimaoca);
    }

    public void oznaciProcitana(int idPrimaoca) {
        jdbc.update("UPDATE korisnici.obavestenje SET procitano = true WHERE primalac = ? AND NOT procitano", idPrimaoca);
    }
}