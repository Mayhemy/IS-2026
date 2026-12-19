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



/* =========================================================
   Demo troškovi - tabela Trošak (faza = id_faze)
   ========================================================= */

const TROSKOVI = [
    { id_troska: 1, faza: 1, iznos: 18000, datum: '2026-10-01 10:00', opis: 'Honorar scenariste i storyboard-a' },
    { id_troska: 2, faza: 1, iznos: 9500,  datum: '2026-11-10 14:30', opis: 'Dizajn likova' },
    { id_troska: 3, faza: 2, iznos: 22000, datum: '2026-12-01 09:15', opis: 'Licence za softver za animaciju' },
    { id_troska: 4, faza: 2, iznos: 14500, datum: '2026-12-15 12:00', opis: 'Honorari animatora za decembar' },
    { id_troska: 5, faza: 4, iznos: 6000,  datum: '2026-12-10 11:00', opis: 'Razvoj koncepta lika' }
];


/* =========================================================
   Demo materijali i verzije - tabele Materijal, Verzija,
   Verzija_materijala, Fajl_materijala i Odluka.
   Verzija_materijala i Verzije_scenarija nasleđuju Verziju,
   pa im se id_verzije ne ponavljaju (1-9 materijali, 11-19 scenario).
   autor i odgovorni = id_zaposlenog (član produkcionog tima)
   ========================================================= */

const MATERIJALI = [
    { id_materijala: 1, zadatak: 2, naziv: 'Animatik celog filma',        tip: 'Skice kadrova',      stanje: 'Odobren' },
    { id_materijala: 2, zadatak: 3, naziv: 'Scena 1 - šuma noću',         tip: 'Animirana sekvenca', stanje: 'Predat' },
    { id_materijala: 3, zadatak: 4, naziv: 'Scena 2 - penjanje na drvo',  tip: 'Animirana sekvenca', stanje: 'U Izradi' }
];

// Verzija + Verzija_materijala (materijal = id_materijala)
const VERZIJE_MATERIJALA = [
    { id_verzije: 1, materijal: 1, broj_verzije: 1, autor: 4, napomena: 'Prva verzija animatika.',              datum_predaje: '2026-10-25 16:00' },
    { id_verzije: 2, materijal: 1, broj_verzije: 2, autor: 4, napomena: 'Skraćen kraj, dodat krupni plan.',     datum_predaje: '2026-11-08 12:30' },
    { id_verzije: 3, materijal: 2, broj_verzije: 1, autor: 5, napomena: 'Kompletna sekvenca, bez zvuka.',       datum_predaje: '2026-12-05 18:10' },
    { id_verzije: 4, materijal: 2, broj_verzije: 2, autor: 5, napomena: 'Usporeno kretanje lisice, dodata senka.', datum_predaje: '2026-12-16 15:45' }
];

const FAJLOVI = [
    { id_fajla: 1, verzija: 1, naziv_fajla: 'animatik_v1.mp4',       velicina: 48200000,  putanja: '/materijali/1/1/animatik_v1.mp4' },
    { id_fajla: 2, verzija: 2, naziv_fajla: 'animatik_v2.mp4',       velicina: 51700000,  putanja: '/materijali/1/2/animatik_v2.mp4' },
    { id_fajla: 3, verzija: 3, naziv_fajla: 'scena1_v1.mp4',         velicina: 126400000, putanja: '/materijali/2/3/scena1_v1.mp4' },
    { id_fajla: 4, verzija: 4, naziv_fajla: 'scena1_v2.mp4',         velicina: 131900000, putanja: '/materijali/2/4/scena1_v2.mp4' },
    { id_fajla: 5, verzija: 4, naziv_fajla: 'scena1_v2_kadrovi.pdf', velicina: 2300000,   putanja: '/materijali/2/4/scena1_v2_kadrovi.pdf' }
];

// Odluka o verziji (odobren: true = odobreno, false = vraćeno na doradu)
// Verzija bez odluke čeka pregled.
const ODLUKE = [
    { id_odluke: 1, verzija: 1,  odgovorni: 3, odobren: false, komentar: 'Kraj je predug, treba ga skratiti.',        datum: '2026-10-27 10:00' },
    { id_odluke: 2, verzija: 2,  odgovorni: 3, odobren: true,  komentar: 'Odlično, može u produkciju.',               datum: '2026-11-09 09:30' },
    { id_odluke: 3, verzija: 3,  odgovorni: 3, odobren: false, komentar: 'Lisica se kreće prebrzo u drugom kadru.',   datum: '2026-12-08 11:20' },
    { id_odluke: 4, verzija: 11, odgovorni: 4, odobren: false, komentar: 'Kraj je predug, skrati ga na jednu scenu.', datum: '2026-09-18 13:00' },
    { id_odluke: 5, verzija: 12, odgovorni: 4, odobren: true,  komentar: 'Odobreno.',                                 datum: '2026-09-29 10:00' }
];


/* =========================================================
   Demo scenario - tabele Verzije_scenarija i Scena
   ========================================================= */

// Verzija + Verzije_scenarija (projekat = id_projekta)
const VERZIJE_SCENARIJA = [
    { id_verzije: 11, projekat: 1, broj_verzije: 1, autor: 7, napomena: 'Prva verzija.',                      datum_predaje: '2026-09-15 12:00', stanje: 'Vraćen Na Doradu' },
    { id_verzije: 12, projekat: 1, broj_verzije: 2, autor: 7, napomena: 'Skraćen kraj, dodat lik sove.',      datum_predaje: '2026-09-28 17:00', stanje: 'Odobren' },
    { id_verzije: 13, projekat: 2, broj_verzije: 1, autor: 7, napomena: 'Pilot epizoda.',                     datum_predaje: '2026-12-14 20:30', stanje: 'Predat' }
];

// verzija = id_verzije iz VERZIJE_SCENARIJA
const SCENE = [
    { id_scene: 1, verzija: 11, naziv: 'Šuma noću',        redni_broj: 1, opis: 'Lisica primećuje mesec.',                       likovi: 'Lisica',        lokacija: 'Šuma',       dijalog: '',                                   trajanje: '00:03:00' },
    { id_scene: 2, verzija: 11, naziv: 'Dug put',          redni_broj: 2, opis: 'Lisica putuje kroz celu šumu.',                 likovi: 'Lisica',        lokacija: 'Šuma',       dijalog: '',                                   trajanje: '00:09:00' },
    { id_scene: 3, verzija: 12, naziv: 'Šuma noću',        redni_broj: 1, opis: 'Lisica izlazi iz jazbine i ugleda pun mesec.',  likovi: 'Lisica',        lokacija: 'Šuma',       dijalog: 'LISICA: Kako je samo blizu...',      trajanje: '00:03:40' },
    { id_scene: 4, verzija: 12, naziv: 'Penjanje na drvo', redni_broj: 2, opis: 'Lisica pokušava da se popne što više.',         likovi: 'Lisica, Sova',  lokacija: 'Stari hrast', dijalog: 'SOVA: Mesec se ne hvata šapama.',    trajanje: '00:03:30' },
    { id_scene: 5, verzija: 12, naziv: 'Na brdu',          redni_broj: 3, opis: 'Lisica shvata da je mesec uvek sa njom.',       likovi: 'Lisica',        lokacija: 'Brdo',       dijalog: '',                                   trajanje: '00:04:50' },
    { id_scene: 6, verzija: 13, naziv: 'Buđenje',          redni_broj: 1, opis: 'Robot se prvi put uključuje u radionici.',      likovi: 'Bata, Majstor', lokacija: 'Radionica',  dijalog: 'BATA: Zdravo... svete?',             trajanje: '00:05:00' },
    { id_scene: 7, verzija: 13, naziv: 'Prvi prijatelj',   redni_broj: 2, opis: 'Bata upoznaje mačku iz komšiluka.',             likovi: 'Bata, Mačka',   lokacija: 'Dvorište',   dijalog: 'BATA: Da li i ti imaš bateriju?',    trajanje: '00:07:00' }
];


/* =========================================================
   Demo montaža - tabele Montaža i Stavka_montaže
   ========================================================= */

const MONTAZE = [
    { id_montaze: 1, projekat: 1, stanje: 'U Izradi' }
];

// montaza = id_montaze, scena = id_scene (iz odobrene verzije scenarija)
const STAVKE_MONTAZE = [
    { id_stavke: 1, montaza: 1, scena: 3, redni_broj: 1, pocetak: '00:00:00', kraj: '00:03:40' },
    { id_stavke: 2, montaza: 1, scena: 4, redni_broj: 2, pocetak: '00:03:40', kraj: '00:07:10' }
];