package rs.matf.studio.zajednicko;

import java.math.BigDecimal;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

public final class Format {

    private static final DateTimeFormatter DATUM = DateTimeFormatter.ofPattern("dd.MM.yyyy.");

    private Format() {
    }

    public static String novac(BigDecimal iznos, String valuta) {
        DecimalFormatSymbols simboli = new DecimalFormatSymbols(Locale.ROOT);
        simboli.setGroupingSeparator('.');
        simboli.setDecimalSeparator(',');
        return new DecimalFormat("#,##0.##", simboli).format(iznos) + " " + valuta;
    }

    public static String datum(LocalDate datum) {
        return datum == null ? "—" : DATUM.format(datum);
    }

    public static String period(LocalDate pocetak, LocalDate zavrsetak) {
        return datum(pocetak) + " – " + datum(zavrsetak);
    }
}