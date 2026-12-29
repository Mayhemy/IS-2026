package rs.matf.studio.nalozi;

import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class ZaposleniRepozitorijum {

    public record Nalog(Korisnik korisnik, String hesLozinke, boolean deaktiviran, int neuspesnePrijave) {
    }

    private static final RowMapper<Korisnik> KORISNIK = (rs, i) -> new Korisnik(
            rs.getInt("id_zaposlenog"), rs.getString("ime"), rs.getString("prezime"), rs.getString("uloga"));

    private final JdbcTemplate jdbc;

    public ZaposleniRepozitorijum(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<Korisnik> nadjiAktivnog(int id) {
        return jdbc.query("SELECT * FROM korisnici.zaposleni WHERE id_zaposlenog = ? AND NOT deaktiviran_nalog",
                KORISNIK, id).stream().findFirst();
    }

    public Optional<Nalog> nadjiNalog(String korisnickoIme) {
        return jdbc.query("SELECT * FROM korisnici.zaposleni WHERE korisnicko_ime = ?",
                (rs, i) -> new Nalog(KORISNIK.mapRow(rs, i), rs.getString("lozinka"),
                        rs.getBoolean("deaktiviran_nalog"), rs.getInt("neuspesne_prijave")),
                korisnickoIme).stream().findFirst();
    }

    public int uvecajNeuspesnePrijave(int id) {
        return jdbc.queryForObject("UPDATE korisnici.zaposleni SET neuspesne_prijave = neuspesne_prijave + 1 "
                + "WHERE id_zaposlenog = ? RETURNING neuspesne_prijave", Integer.class, id);
    }

    public void evidentirajPrijavu(int id) {
        jdbc.update("UPDATE korisnici.zaposleni SET neuspesne_prijave = 0, datum_poslednje_prijave = localtimestamp "
                + "WHERE id_zaposlenog = ?", id);
    }
}