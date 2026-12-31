package rs.matf.studio.projekti.budzet;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import rs.matf.studio.projekti.budzet.Formulari.NoviTrosak;
import rs.matf.studio.projekti.budzet.PregledBudzeta.Izmena;
import rs.matf.studio.projekti.budzet.PregledBudzeta.Trosak;

@Repository
public class BudzetRepozitorijum {

    private final JdbcTemplate jdbc;

    public BudzetRepozitorijum(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Faza> faze(int idProjekta) {
        return jdbc.query("SELECT f.*, coalesce((SELECT sum(t.iznos) FROM projekti.trosak t WHERE t.faza = f.id_faze), 0) AS utroseno "
                + "FROM projekti.faza_produkcije f WHERE f.projekat = ? ORDER BY f.redni_broj",
                (rs, i) -> new Faza(rs.getInt("id_faze"), rs.getString("naziv"), rs.getInt("redni_broj"), rs.getString("status"),
                        rs.getBigDecimal("planirani_budzet"), rs.getObject("planirani_datum_pocetka", LocalDate.class),
                        rs.getObject("planirani_datum_zavrsetka", LocalDate.class), rs.getBigDecimal("utroseno")),
                idProjekta);
    }

    public Optional<Integer> projekatFaze(int idFaze) {
        return jdbc.query("SELECT projekat FROM projekti.faza_produkcije WHERE id_faze = ?",
                (rs, i) -> rs.getInt("projekat"), idFaze).stream().findFirst();
    }

    public List<Trosak> troskovi(int idProjekta) {
        return jdbc.query("SELECT t.*, f.naziv AS faza_naziv FROM projekti.trosak t "
                + "JOIN projekti.faza_produkcije f ON f.id_faze = t.faza WHERE f.projekat = ? ORDER BY t.datum DESC, t.id_troska DESC",
                (rs, i) -> new Trosak(rs.getInt("id_troska"), rs.getString("faza_naziv"), rs.getBigDecimal("iznos"),
                        rs.getObject("datum", LocalDateTime.class), rs.getString("opis")),
                idProjekta);
    }

    public List<Izmena> izmene(int idProjekta) {
        return jdbc.query("SELECT i.datum_izmene, i.opis_izmene, i.faza_naziv, z.ime || ' ' || z.prezime AS autor FROM ("
                + "  SELECT i.id_izmene, i.datum_izmene, i.opis_izmene, i.autor, f.naziv AS faza_naziv, f.redni_broj "
                + "  FROM projekti.izmena_faza i JOIN projekti.faza_produkcije f ON f.id_faze = i.faza WHERE f.projekat = ? "
                + "  UNION ALL "
                + "  SELECT id_izmene, datum_izmene, opis_izmene, autor, NULL, 0 FROM projekti.izmena_projekta WHERE projekat = ?"
                + ") i JOIN korisnici.zaposleni z ON z.id_zaposlenog = i.autor "
                + "ORDER BY i.datum_izmene DESC, i.redni_broj, i.id_izmene DESC",
                (rs, i) -> new Izmena(rs.getObject("datum_izmene", LocalDateTime.class), rs.getString("autor"),
                        rs.getString("faza_naziv"), rs.getString("opis_izmene")),
                idProjekta, idProjekta);
    }

    public void sacuvajPlanFaze(Faza faza) {
        jdbc.update("UPDATE projekti.faza_produkcije SET planirani_budzet = ?, planirani_datum_pocetka = ?, "
                + "planirani_datum_zavrsetka = ? WHERE id_faze = ?",
                faza.planiraniBudzet(), faza.planiraniPocetak(), faza.planiraniZavrsetak(), faza.id());
    }

    public void dodajTrosak(NoviTrosak trosak) {
        jdbc.update("INSERT INTO projekti.trosak (faza, iznos, datum, opis) VALUES (?, ?, ?, ?)",
                trosak.idFaze(), trosak.iznos(), trosak.datum(), trosak.opis().trim());
    }

    public void zabeleziIzmenuFaze(int idFaze, int idAutora, String opis) {
        jdbc.update("INSERT INTO projekti.izmena_faza (faza, autor, opis_izmene) VALUES (?, ?, ?)", idFaze, idAutora, opis);
    }

    public void zabeleziIzmenuProjekta(int idProjekta, int idAutora, String opis) {
        jdbc.update("INSERT INTO projekti.izmena_projekta (projekat, autor, opis_izmene) VALUES (?, ?, ?)",
                idProjekta, idAutora, opis);
    }
}