/* =========================================================
   APP - logika interfejsa
   Za sada: prijava na sistem (slučaj upotrebe "Prijava na sistem")
   ========================================================= */

// Kraći zapis za document.querySelector: $('#lozinka') umesto document.querySelector('#lozinka')
const $ = (selektor) => document.querySelector(selektor);

let korisnik = null;   // zaposleni koji je trenutno prijavljen (null = niko)
let take = 1;          // broj pokušaja prijave - prikazuje se u ćeliji TAKE na klapi

// Zaključavanje posle 3 pokušaja (tok A3). U modelu baze za ovo još nema polja,
// pa se pamti samo ovde, dok je stranica otvorena. Ključ je korisničko ime.
const neuspesniPokusaji = {};      // npr. { dizajner: 2 }
const zakljucaniNalozi = [];       // npr. ['dizajner']


/* ---------- PRIJAVA ----------
   Vraća tekst greške ako prijava nije uspela, ili null ako jeste.
   Redosled provera prati slučaj upotrebe "Prijava na sistem".       */
function prijava(korisnickoIme, lozinka) {
    if (!korisnickoIme || !lozinka) {
        return 'Unesite korisničko ime i lozinku.';
    }

    const zaposleni = ZAPOSLENI.find(z => z.korisnicko_ime === korisnickoIme);

    // A2: ne otkrivamo da li je pogrešno korisničko ime ili lozinka
    if (!zaposleni) {
        return 'Pogrešno korisničko ime ili lozinka.';
    }
    // A4: deaktiviran nalog
    if (zaposleni.deaktiviran_nalog) {
        return 'Nalog je neaktivan.';
    }
    // A3: zaključan nalog
    if (zakljucaniNalozi.includes(korisnickoIme)) {
        return 'Nalog je zaključan. Obratite se administratoru.';
    }
    // A2 + A3: pogrešna lozinka, posle 3 puta nalog se zaključava
    if (zaposleni.lozinka !== lozinka) {
        neuspesniPokusaji[korisnickoIme] = (neuspesniPokusaji[korisnickoIme] || 0) + 1;
        if (neuspesniPokusaji[korisnickoIme] >= 3) {
            zakljucaniNalozi.push(korisnickoIme);
            return 'Tri neuspešna pokušaja - nalog je zaključan. Obratite se administratoru.';
        }
        return `Pogrešno korisničko ime ili lozinka. (pokušaj ${neuspesniPokusaji[korisnickoIme]} od 3)`;
    }

    // Uspešna prijava
    neuspesniPokusaji[korisnickoIme] = 0;
    zaposleni.datum_poslednje_prijave = new Date().toISOString();   // polje iz baze
    korisnik = zaposleni;
    return null;
}


/* ---------- PRELAZ IZMEĐU EKRANA ---------- */
function prikaziPocetnu() {
    $('#login-ekran').hidden = true;
    $('#aplikacija').hidden = false;

    // Donji deo trake: ko je prijavljen
    $('#ime-korisnika').textContent = `${korisnik.ime} ${korisnik.prezime}`;
    $('#uloga-korisnika').textContent = korisnik.uloga;

    // Meni - za sada samo jedna stavka (u sledećem commitu zavisi od uloge)
    $('#navigacija').innerHTML = `
        <a href="#" class="aktivno"><i class="fa-solid fa-house"></i><span>Početna</span></a>`;

    // Sadržaj početne strane
    $('#sadrzaj').innerHTML = `
        <h1>Zdravo, ${korisnik.ime}!</h1>
        <p class="podnaslov">Prijavljeni ste kao ${korisnik.uloga}.</p>`;
}

function odjava() {
    korisnik = null;
    take = 1;
    $('#take-broj').textContent = take;
    $('#login-forma').reset();              // briše uneto korisničko ime i lozinku
    $('#login-greska').textContent = '';
    $('#aplikacija').hidden = true;
    $('#login-ekran').hidden = false;
}


/* ---------- KLAPA TRESE KAD JE PRIJAVA POGREŠNA ---------- */
function protresiKlapu() {
    const klapa = $('#login-forma');
    klapa.classList.remove('trese');
    void klapa.offsetWidth;                 // trik da animacija krene ponovo i drugi put
    klapa.classList.add('trese');
}


/* ---------- POKRETANJE (izvršava se jednom, kad se stranica učita) ---------- */

// Današnji datum u ćeliji DATUM, npr. "15.12."
const danas = new Date();
$('#danasnji-datum').textContent = `${danas.getDate()}.${danas.getMonth() + 1}.`;

// Demo nalozi ispod klape - po jedno dugme za svaku ulogu
$('#demo-cipovi').innerHTML = ZAPOSLENI
    .filter(z => !z.deaktiviran_nalog)
    .map(z => `<button type="button" data-korisnicko="${z.korisnicko_ime}">${z.uloga}</button>`)
    .join('');

// Klik na demo nalog popunjava polja
$('#demo-cipovi').addEventListener('click', (e) => {
    const dugme = e.target.closest('button');
    if (!dugme) return;
    $('#korisnicko').value = dugme.dataset.korisnicko;
    $('#lozinka').value = 'lozinka123';
});

// Klik na "Prijavi se" (ili Enter u polju)
$('#login-forma').addEventListener('submit', (e) => {
    e.preventDefault();                     // sprečava da se stranica ponovo učita

    const greska = prijava($('#korisnicko').value.trim(), $('#lozinka').value);

    if (greska) {
        $('#login-greska').textContent = greska;
        take++;
        $('#take-broj').textContent = take;
        protresiKlapu();
    } else {
        prikaziPocetnu();
    }
});

// A1: zaboravljena lozinka
$('#zaboravljena-lozinka').addEventListener('click', () => {
    const korisnickoIme = $('#korisnicko').value.trim();
    if (!korisnickoIme) {
        $('#login-greska').textContent = 'Upišite korisničko ime, pa kliknite ponovo na "Zaboravljena lozinka?".';
    } else {
        // Sistem ne otkriva da li nalog postoji
        $('#login-greska').textContent = 'Ako nalog postoji, link za novu lozinku je poslat na njegovu e-mail adresu.';
    }
});

$('#odjava').addEventListener('click', odjava);
