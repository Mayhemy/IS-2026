package rs.matf.studio.nalozi;

public record Korisnik(int id, String ime, String prezime, String uloga) {

    public static final String PRODUCENT = "Producent";
    public static final String PROJEKTNI_MENADZER = "Projektni menadzer";
}