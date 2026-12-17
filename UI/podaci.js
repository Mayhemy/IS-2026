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