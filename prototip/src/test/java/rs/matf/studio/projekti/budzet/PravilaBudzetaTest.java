package rs.matf.studio.projekti.budzet;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;

import rs.matf.studio.projekti.Projekat;
import rs.matf.studio.projekti.budzet.Formulari.IzmenaRoka;
import rs.matf.studio.projekti.budzet.Formulari.NoviTrosak;
import rs.matf.studio.projekti.budzet.Formulari.PlanBudzeta;
import rs.matf.studio.projekti.budzet.Formulari.PlanFaze;
import rs.matf.studio.projekti.budzet.Formulari.Preraspodela;
import rs.matf.studio.projekti.budzet.Upozorenje.Vrsta;

class PravilaBudzetaTest {

    private static final LocalDate DANAS = LocalDate.of(2027, 1, 10);
    private static final LocalDateTime SADA = DANAS.atTime(12, 0);

    private static final Faza SCENARIO = faza(1, "Scenario", "1000", "600", "2027-01-01", "2027-01-31");
    private static final Faza ANIMACIJA = faza(2, "Animacija", "5000", "0", "2027-02-01", "2027-04-30");
    private static final List<Faza> FAZE = List.of(SCENARIO, ANIMACIJA);

    @Test
    void ispravanPlanNemaGresaka() {
        assertThat(PravilaBudzeta.proveriPlan(plan("6000", "1000", "5000", "EUR", null), projekat("0"), FAZE)).isEmpty();
    }

    @Test
    void zbirFazaNePrelaziUkupniBudzet() {
        assertThat(PravilaBudzeta.proveriPlan(plan("5999.99", "1000", "5000", "EUR", null), projekat("0"), FAZE))
                .containsOnlyKeys("ukupniBudzet");
    }

    @Test
    void izmenaPostojecegPlanaTraziRazlog() {
        assertThat(PravilaBudzeta.proveriPlan(plan("6000", "1000", "5000", "EUR", " "), projekat("6000"), FAZE))
                .containsOnlyKeys("razlog");
    }

    @Test
    void budzetFazeSeNeSmanjujeIspodUtrosenog() {
        assertThat(PravilaBudzeta.proveriPlan(plan("6000", "599", "5000", "EUR", "x"), projekat("6000"), FAZE))
                .containsOnlyKeys("faza-1-budzet");
        assertThat(PravilaBudzeta.proveriPlan(plan("6000", "600", "5000", "EUR", "x"), projekat("6000"), FAZE)).isEmpty();
    }

    @Test
    void vecPrekoracenaFazaMozeDaZadrziIliPovecaBudzet() {
        List<Faza> faze = List.of(faza(1, "Scenario", "1000", "1500", "2027-01-01", "2027-01-31"), ANIMACIJA);
        assertThat(PravilaBudzeta.proveriPlan(plan("6000", "1000", "5000", "EUR", "x"), projekat("6000"), faze)).isEmpty();
        assertThat(PravilaBudzeta.proveriPlan(plan("6000", "999", "5000", "EUR", "x"), projekat("6000"), faze))
                .containsOnlyKeys("faza-1-budzet");
    }

    @Test
    void valutaSeNeMenjaAkoPostojeTroskovi() {
        assertThat(PravilaBudzeta.proveriPlan(plan("6000", "1000", "5000", "RSD", "x"), projekat("6000"), FAZE))
                .containsOnlyKeys("valuta");
    }

    @Test
    void neispravniDatumiIPreklapanjeFaza() {
        PlanBudzeta plan = new PlanBudzeta(iznos("6000"), "EUR", List.of(
                new PlanFaze(1, iznos("1000"), dan("2027-01-31"), dan("2027-01-01")),
                new PlanFaze(2, iznos("5000"), null, dan("2027-04-30"))), null);
        assertThat(PravilaBudzeta.proveriPlan(plan, projekat("0"), FAZE)).containsOnlyKeys("faza-1-zavrsetak", "faza-2-pocetak");

        PlanBudzeta preklapanje = new PlanBudzeta(iznos("6000"), "EUR", List.of(
                new PlanFaze(1, iznos("1000"), dan("2027-01-01"), dan("2027-02-01")),
                new PlanFaze(2, iznos("5000"), dan("2027-02-01"), dan("2027-04-30"))), null);
        assertThat(PravilaBudzeta.proveriPlan(preklapanje, projekat("0"), FAZE)).containsOnlyKeys("faza-2-pocetak");
    }

    @Test
    void prazanPlanPrijavljujeSvaPolja() {
        assertThat(PravilaBudzeta.proveriPlan(new PlanBudzeta(null, null, null, null), projekat("0"), FAZE))
                .containsOnlyKeys("ukupniBudzet", "valuta", "faza-1-budzet", "faza-2-budzet");
    }

    @Test
    void obaveznaPoljaTroska() {
        NoviTrosak prazan = new NoviTrosak(null, null, null, "", false, null);
        assertThat(PravilaBudzeta.proveriTrosak(prazan, null, "EUR", SADA)).containsOnlyKeys("idFaze", "iznos", "datum", "opis");
    }

    @Test
    void trosakNeMozeBitiUBuducnosti() {
        assertThat(PravilaBudzeta.proveriTrosak(trosak("10", SADA.plusMinutes(1)), SCENARIO, "EUR", SADA)).containsOnlyKeys("datum");
    }

    @Test
    void korekcijaNeMozeBitiVecaOdUtrosenog() {
        assertThat(PravilaBudzeta.proveriTrosak(trosak("-600", SADA), SCENARIO, "EUR", SADA)).isEmpty();
        assertThat(PravilaBudzeta.proveriTrosak(trosak("-600.01", SADA), SCENARIO, "EUR", SADA)).containsOnlyKeys("iznos");
    }

    @Test
    void nastavakUzPrekoracenjeTraziObrazlozenje() {
        NoviTrosak trosak = new NoviTrosak(1, iznos("900"), SADA, "opis", true, "");
        assertThat(PravilaBudzeta.proveriTrosak(trosak, SCENARIO, "EUR", SADA)).containsOnlyKeys("obrazlozenje");
    }

    @Test
    void prekoracenjeJeTekPrekoPreostalihSredstava() {
        assertThat(PravilaBudzeta.prekoracuje(SCENARIO, iznos("400"))).isFalse();
        assertThat(PravilaBudzeta.prekoracuje(SCENARIO, iznos("400.01"))).isTrue();
    }

    @Test
    void upozorenjeTekPosle80Posto() {
        assertThat(PravilaBudzeta.upozorenja(SCENARIO.saTroskom(iznos("200")), DANAS)).isEmpty();
        assertThat(PravilaBudzeta.upozorenja(SCENARIO.saTroskom(iznos("200.01")), DANAS))
                .extracting(Upozorenje::vrsta).containsExactly(Vrsta.BUDZET_PRI_KRAJU);
        assertThat(PravilaBudzeta.upozorenja(SCENARIO.saTroskom(iznos("400.01")), DANAS))
                .extracting(Upozorenje::vrsta).containsExactly(Vrsta.BUDZET_PREKORACEN);
    }

    @Test
    void preraspodelaNeSpustaBudzetIspodUtrosenog() {
        assertThat(PravilaBudzeta.proveriPreraspodelu(new Preraspodela(1, 2, iznos("400"), "x"), SCENARIO, ANIMACIJA, "EUR")).isEmpty();
        assertThat(PravilaBudzeta.proveriPreraspodelu(new Preraspodela(1, 2, iznos("401"), "x"), SCENARIO, ANIMACIJA, "EUR"))
                .containsOnlyKeys("iznos");
    }

    @Test
    void preraspodelaTraziRazliciteFazeIRazlog() {
        assertThat(PravilaBudzeta.proveriPreraspodelu(new Preraspodela(1, 1, iznos("-5"), null), SCENARIO, SCENARIO, "EUR"))
                .containsOnlyKeys("uFazu", "iznos", "razlog");
    }

    @Test
    void rokNeSmeDaSePreklopiSaSusednomFazom() {
        assertThat(PravilaBudzeta.proveriRok(rok("2027-01-01", "2027-02-01"), SCENARIO, FAZE)).containsOnlyKeys("zavrsetak");
        assertThat(PravilaBudzeta.proveriRok(rok("2027-01-31", "2027-04-30"), ANIMACIJA, FAZE)).containsOnlyKeys("pocetak");
        assertThat(PravilaBudzeta.proveriRok(rok("2027-01-05", "2027-01-31"), SCENARIO, FAZE)).isEmpty();
    }

    @Test
    void fazaKasniTekDanPosleRoka() {
        Faza faza = faza(1, "Scenario", "1000", "0", "2027-01-01", "2027-01-10");
        assertThat(PravilaBudzeta.upozorenja(faza, DANAS)).isEmpty();
        assertThat(PravilaBudzeta.upozorenja(faza, DANAS.plusDays(1)))
                .extracting(Upozorenje::vrsta).containsExactly(Vrsta.ROK_PROBIJEN);
    }

    private static BigDecimal iznos(String vrednost) {
        return new BigDecimal(vrednost);
    }

    private static LocalDate dan(String datum) {
        return LocalDate.parse(datum);
    }

    private static Faza faza(int id, String naziv, String budzet, String utroseno, String pocetak, String zavrsetak) {
        return new Faza(id, naziv, id, "U Toku", iznos(budzet), dan(pocetak), dan(zavrsetak), iznos(utroseno));
    }

    private static Projekat projekat(String ukupniBudzet) {
        return new Projekat(1, 2, "Film", "Bajka", "", "00:10:00", "RTS", "U Toku", null, iznos(ukupniBudzet), "EUR");
    }

    private static PlanBudzeta plan(String ukupno, String scenario, String animacija, String valuta, String razlog) {
        return new PlanBudzeta(iznos(ukupno), valuta, List.of(
                new PlanFaze(1, iznos(scenario), SCENARIO.planiraniPocetak(), SCENARIO.planiraniZavrsetak()),
                new PlanFaze(2, iznos(animacija), ANIMACIJA.planiraniPocetak(), ANIMACIJA.planiraniZavrsetak())), razlog);
    }

    private static NoviTrosak trosak(String iznos, LocalDateTime datum) {
        return new NoviTrosak(1, iznos(iznos), datum, "opis", false, null);
    }

    private static IzmenaRoka rok(String pocetak, String zavrsetak) {
        return new IzmenaRoka(dan(pocetak), dan(zavrsetak), "razlog");
    }
}