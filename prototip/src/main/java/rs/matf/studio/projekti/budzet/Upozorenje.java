package rs.matf.studio.projekti.budzet;

public record Upozorenje(Vrsta vrsta, String poruka) {

    public enum Vrsta {
        BUDZET_PRI_KRAJU,
        BUDZET_PREKORACEN,
        ROK_PROBIJEN
    }
}