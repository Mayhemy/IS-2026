/* =========================================================
   PODACI - demo zaposleni, samo za testiranje interfejsa
   Polja su ista kao u tabeli Zaposleni iz modela baze podataka
   (dijagrami/baza_podataka). Osobe su izmišljene.
   Kasnije ovo zamenjuju podaci sa servera (prototip).
   ========================================================= */

const ZAPOSLENI = [
    { id_zaposlenog: 1, ime: 'Ana',    prezime: 'Jovanović',  email: 'ana@studio.rs',    telefon: '0611111111', datum_zaposlenja: '2020-03-01', uloga: 'Administrator',      korisnicko_ime: 'admin',     lozinka: 'lozinka123', deaktiviran_nalog: false, datum_poslednje_prijave: null, privremena_lozinka: false },
    { id_zaposlenog: 2, ime: 'Marko',  prezime: 'Petrović',   email: 'marko@studio.rs',  telefon: '0622222222', datum_zaposlenja: '2019-09-15', uloga: 'Producent',          korisnicko_ime: 'producent', lozinka: 'lozinka123', deaktiviran_nalog: false, datum_poslednje_prijave: null, privremena_lozinka: false },
    { id_zaposlenog: 3, ime: 'Jelena', prezime: 'Nikolić',    email: 'jelena@studio.rs', telefon: '0633333333', datum_zaposlenja: '2021-01-10', uloga: 'Projektni menadžer', korisnicko_ime: 'menadzer',  lozinka: 'lozinka123', deaktiviran_nalog: false, datum_poslednje_prijave: null, privremena_lozinka: false },
    { id_zaposlenog: 4, ime: 'Stefan', prezime: 'Ilić',       email: 'stefan@studio.rs', telefon: '0644444444', datum_zaposlenja: '2018-05-20', uloga: 'Reditelj',           korisnicko_ime: 'reditelj',  lozinka: 'lozinka123', deaktiviran_nalog: false, datum_poslednje_prijave: null, privremena_lozinka: false },
    { id_zaposlenog: 5, ime: 'Nikola', prezime: 'Stojanović', email: 'nikola@studio.rs', telefon: '0655555555', datum_zaposlenja: '2021-06-01', uloga: 'Animator',           korisnicko_ime: 'animator',  lozinka: 'lozinka123', deaktiviran_nalog: false, datum_poslednje_prijave: null, privremena_lozinka: false },
    { id_zaposlenog: 7, ime: 'Milica', prezime: 'Đorđević',   email: 'milica@studio.rs', telefon: '0677777777', datum_zaposlenja: '2022-02-01', uloga: 'Scenarista',         korisnicko_ime: 'scenarista', lozinka: 'lozinka123', deaktiviran_nalog: false, datum_poslednje_prijave: null, privremena_lozinka: false },
    { id_zaposlenog: 8, ime: 'Ivana',  prezime: 'Ristić',     email: 'ivana@studio.rs',  telefon: '0688888888', datum_zaposlenja: '2019-12-01', uloga: 'Montažer',           korisnicko_ime: 'montazer',   lozinka: 'lozinka123', deaktiviran_nalog: false, datum_poslednje_prijave: null, privremena_lozinka: false },   
    // Deaktiviran nalog - za proveru toka A4 (prijava nije dozvoljena)
    { id_zaposlenog: 6, ime: 'Petar',  prezime: 'Marić',      email: 'petar@studio.rs',  telefon: '0666666666', datum_zaposlenja: '2018-01-15', uloga: 'Animator',           korisnicko_ime: 'bivsi',     lozinka: 'lozinka123', deaktiviran_nalog: true,  datum_poslednje_prijave: null, privremena_lozinka: false }
];



/* =========================================================
   Demo projekti - polja su ista kao u tabeli Projekat
   producent = id_zaposlenog producenta (veza ka tabeli Zaposleni)
   ========================================================= */

const PROJEKTI = [
    { id_projekta: 1, producent: 2, naziv: 'Lisica i mesec', zanr: 'Bajka', opis: 'Kratkometražni film o lisici koja želi da dohvati mesec.', trajanje: '00:12:00', narucilac: 'RTS', status: 'U toku', datum_kreiranja: '2026-09-01', datum_zavrsetka: '2027-03-31', ukupni_budzet: 120000, valuta: 'EUR' },
    { id_projekta: 2, producent: 2, naziv: 'Robot Bata', zanr: 'Avantura', opis: 'Serijal o malom robotu koji uči kako da bude prijatelj.', trajanje: '00:22:00', narucilac: 'Netflix', status: 'U pripremi', datum_kreiranja: '2026-11-20', datum_zavrsetka: '2027-12-31', ukupni_budzet: 450000, valuta: 'EUR' },
    { id_projekta: 3, producent: 2, naziv: 'Zimska priča', zanr: 'Porodični', opis: 'Novogodišnja priča o snesku koji ne želi da se otopi.', trajanje: '00:08:30', narucilac: 'Studio B', status: 'Završen', datum_kreiranja: '2025-10-01', datum_zavrsetka: '2026-01-15', ukupni_budzet: 60000, valuta: 'EUR' }
];


/* =========================================================
   Demo faze, zadaci i dodele - polja su ista kao u tabelama
   Faza_produkcije, Zadatak i Dodela_zadatka.
   projekat = id_projekta, faza = id_faze, zadatak = id_zadatka,
   clan_tima i dodelio = id_zaposlenog
   ========================================================= */

const FAZE = [
    { id_faze: 1, projekat: 1, naziv: 'Predprodukcija', opis: 'Scenario, storyboard i dizajn likova', redni_broj: 1, planirani_budzet: 30000, planirani_datum_pocetka: '2026-09-01', planirani_datum_zavrsetka: '2026-11-15', datum_pocetka: '2026-09-01', datum_zavrsetka: '2026-11-14', status: 'Završena' },
    { id_faze: 2, projekat: 1, naziv: 'Produkcija',     opis: 'Animacija svih scena',                 redni_broj: 2, planirani_budzet: 65000, planirani_datum_pocetka: '2026-11-16', planirani_datum_zavrsetka: '2027-02-15', datum_pocetka: '2026-11-16', datum_zavrsetka: null,         status: 'U Toku' },
    { id_faze: 3, projekat: 1, naziv: 'Postprodukcija', opis: 'Zvuk i montaža',                       redni_broj: 3, planirani_budzet: 25000, planirani_datum_pocetka: '2027-02-16', planirani_datum_zavrsetka: '2027-03-31', datum_pocetka: null,         datum_zavrsetka: null,         status: 'Planirana' },
    { id_faze: 4, projekat: 2, naziv: 'Razvoj ideje',   opis: 'Koncept i pilot scenario',             redni_broj: 1, planirani_budzet: 40000, planirani_datum_pocetka: '2026-12-01', planirani_datum_zavrsetka: '2027-02-28', datum_pocetka: '2026-12-01', datum_zavrsetka: null,         status: 'U Toku' }
];

const ZADACI = [
    { id_zadatka: 1, naziv: 'Scenario - finalna verzija',        opis: 'Konačna verzija scenarija sa tri scene.',  rok: '2026-10-01', vrsta: 'Scenario',  stanje: 'Završen',           faza: 1 },
    { id_zadatka: 2, naziv: 'Režija animatika',                  opis: 'Grubi animatik celog filma.',              rok: '2026-11-10', vrsta: 'Režija',    stanje: 'Završen',           faza: 1 },
    { id_zadatka: 3, naziv: 'Animacija scene 1 - šuma noću',     opis: 'Lisica izlazi iz jazbine i gleda u mesec.', rok: '2026-12-20', vrsta: 'Animacija', stanje: 'Predat Na Pregled', faza: 2 },
    { id_zadatka: 4, naziv: 'Animacija scene 2 - penjanje na drvo', opis: 'Sekvenca od oko 40 sekundi.',           rok: '2027-01-10', vrsta: 'Animacija', stanje: 'U Radu',            faza: 2 },
    { id_zadatka: 5, naziv: 'Ispravka scenarija scene 3',        opis: 'Skratiti završnu scenu.',                  rok: '2026-12-12', vrsta: 'Scenario',  stanje: 'Za Doradu',         faza: 2 },
    { id_zadatka: 6, naziv: 'Animacija scene 3 - na brdu',       opis: '',                                         rok: '2027-01-30', vrsta: 'Animacija', stanje: 'Kreiran',           faza: 2 },
    { id_zadatka: 7, naziv: 'Montaža probne verzije',            opis: 'Spojiti scene 1-3 bez zvuka.',             rok: '2027-03-10', vrsta: 'Montaža',   stanje: 'Dodeljen',          faza: 3 },
    { id_zadatka: 8, naziv: 'Pilot scenario',                    opis: 'Prva epizoda serijala.',                   rok: '2027-01-15', vrsta: 'Scenario',  stanje: 'U Radu',            faza: 4 }
];

// Ko radi na kom zadatku. Zadatak 6 još nije dodeljen, pa za njega nema reda.
// datum_oduzimanja: null znači da je dodela još važeća.
const DODELE = [
    { id_dodele: 1, zadatak: 1, clan_tima: 7, dodelio: 3, datum_dodele: '2026-09-05', datum_oduzimanja: null, preopterecen: false },
    { id_dodele: 2, zadatak: 2, clan_tima: 4, dodelio: 3, datum_dodele: '2026-10-02', datum_oduzimanja: null, preopterecen: false },
    { id_dodele: 3, zadatak: 3, clan_tima: 5, dodelio: 3, datum_dodele: '2026-11-17', datum_oduzimanja: null, preopterecen: false },
    { id_dodele: 4, zadatak: 4, clan_tima: 5, dodelio: 3, datum_dodele: '2026-11-17', datum_oduzimanja: null, preopterecen: false },
    { id_dodele: 5, zadatak: 5, clan_tima: 7, dodelio: 3, datum_dodele: '2026-11-20', datum_oduzimanja: null, preopterecen: false },
    { id_dodele: 6, zadatak: 7, clan_tima: 8, dodelio: 3, datum_dodele: '2026-12-01', datum_oduzimanja: null, preopterecen: false },
    { id_dodele: 7, zadatak: 8, clan_tima: 7, dodelio: 3, datum_dodele: '2026-12-02', datum_oduzimanja: null, preopterecen: false }
];