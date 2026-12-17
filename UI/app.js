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



let izabraniProjekat = 1;          // projekat izabran u padajućem meniju (na strani Zadaci)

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
    
         // Otvori početnu stranu (meni i sadržaj crta funkcija prikazi)
    location.hash = '#/pocetna';
    prikazi();   
}

function odjava() {
    korisnik = null;
    take = 1;
    $('#take-broj').textContent = take;
    $('#login-forma').reset();              // briše uneto korisničko ime i lozinku
    $('#login-greska').textContent = '';
    $('#aplikacija').hidden = true;
    $('#login-ekran').hidden = false;
    location.hash = '';                     // briše adresu strane, npr. #/zaposleni
}



/* ---------- MENI PO ULOGAMA ---------- */

// Sve stavke menija: naziv i ikonica (ikonice se biraju na fontawesome.com/icons)
const STAVKE = {
    pocetna:   { naziv: 'Početna',   ikona: 'fa-house' },
    zaposleni: { naziv: 'Zaposleni', ikona: 'fa-users' },
    projekti:  { naziv: 'Projekti',  ikona: 'fa-clapperboard' },
    budzet:    { naziv: 'Budžet i rokovi', ikona: 'fa-coins' },
    faze:      { naziv: 'Faze produkcije', ikona: 'fa-layer-group' },
    zadaci:    { naziv: 'Zadaci',    ikona: 'fa-list-check' },
    pregled:   { naziv: 'Pregled materijala', ikona: 'fa-magnifying-glass' },
    scenario:  { naziv: 'Scenario',  ikona: 'fa-scroll' },
    moji:      { naziv: 'Moji zadaci', ikona: 'fa-clipboard-list' },
    montaza:   { naziv: 'Montaža',   ikona: 'fa-scissors' }
};

// Koje stavke vidi koja uloga. Uloga koje još nema ovde vidi samo Početnu.
const MENI_PO_ULOGAMA = {
    'Administrator': ['pocetna', 'zaposleni'],
    'Producent':     ['pocetna', 'projekti', 'budzet'],
    'Projektni menadžer': ['pocetna', 'projekti', 'faze', 'zadaci', 'pregled'],
    'Reditelj':      ['pocetna', 'scenario', 'moji'],
    'Scenarista':    ['pocetna', 'scenario', 'moji'],
    'Montažer':      ['pocetna', 'moji', 'montaza'],

    // Ostali članovi produkcionog tima vide samo svoje zadatke
    'Storyboarder':   ['pocetna', 'moji'],
    'Dizajner':       ['pocetna', 'moji'],
    'Animator':       ['pocetna', 'moji'],
    'Audio dizajner': ['pocetna', 'moji']
};


function meniZaUlogu(uloga) {
    return MENI_PO_ULOGAMA[uloga] || ['pocetna'];
}




/* ---------- POMOĆNE FUNKCIJE ZA PRIKAZ ---------- */

// '2027-03-31' → '31.03.2027.'
function datum(d) {
    if (!d) return '—';
    const [godina, mesec, dan] = d.split('-');
    return `${dan}.${mesec}.${godina}.`;
}

// 120000, 'EUR' → '120.000 EUR'
function novac(iznos, valuta) {
    return iznos.toLocaleString('sr-RS') + ' ' + valuta;
}

// Mala oznaka statusa. Svaki status ima svoj izgled (klasa u styles.css).
// Nazivi statusa su isti kao u enumeracijama iz baze.
function bedz(status) {
    const klase = {
        // Status_projekta
        'U Pripremi': 'svetao', 'U Toku': 'taman', 'Završen': 'okvir',
        // Status_faze
        'Planirana': 'prazan', 'Završena': 'okvir',
        // Stanje_zadatka
        'Kreiran': 'prazan', 'Dodeljen': 'svetao', 'U Radu': 'taman',
        'Predat Na Pregled': 'isprekidan', 'Za Doradu': 'prugast'
    };
    return `<span class="bedz ${klase[status] || ''}">${status}</span>`;
}

// Ime i prezime zaposlenog po id-ju
function imeZaposlenog(id) {
    const z = ZAPOSLENI.find(z => z.id_zaposlenog === id);
    return z ? `${z.ime} ${z.prezime}` : '—';
}

// Kome je zadatak trenutno dodeljen (važeća dodela = nema datum oduzimanja)
function clanZadatka(idZadatka) {
    const dodela = DODELE.find(d => d.zadatak === idZadatka && !d.datum_oduzimanja);
    return dodela ? dodela.clan_tima : null;
}

// Promena projekta u padajućem meniju
function izaberiProjekat(id) {
    izabraniProjekat = Number(id);
    prikazi();
}


// Šta član tima može da uradi sa zadatkom - zavisi od stanja (dijagram stanja zadatka)
function akcijaZadatka(stanje) {
    switch (stanje) {
        case 'Dodeljen':
            return `<button class="dugme siroko" type="button"><i class="fa-solid fa-play"></i> Započni rad</button>`;
        case 'U Radu':
            return `<button class="dugme siroko" type="button"><i class="fa-solid fa-upload"></i> Predaj materijal</button>`;
        case 'Za Doradu':
            return `<button class="dugme siroko" type="button"><i class="fa-solid fa-rotate-left"></i> Započni doradu</button>`;
        case 'Predat Na Pregled':
            return `<p class="napomena"><i class="fa-regular fa-hourglass-half"></i> Čeka pregled projektnog menadžera</p>`;
        default:
            return '';      // Završen - nema više šta da se radi
    }
}

// Jedna kartica zadatka (za stranu Moji zadaci)
function karticaZadatka(z) {
    const faza = FAZE.find(f => f.id_faze === z.faza);
    const projekat = PROJEKTI.find(p => p.id_projekta === faza.projekat);
    const danasnji = new Date().toISOString().slice(0, 10);
    const kasni = z.stanje !== 'Završen' && z.rok < danasnji;
    return `
        <div class="kartica">
            <div class="kartica-vrh">
                <span class="siva">${projekat.naziv} · ${faza.naziv}</span>
                ${bedz(z.stanje)}
            </div>
            <h3>${z.naziv}</h3>
            <p class="opis">${z.opis || 'Bez opisa.'}</p>
            <dl>
                <dt>Vrsta</dt> <dd>${z.vrsta}</dd>
                <dt>Rok</dt>   <dd class="${kasni ? 'kasni' : ''}">${datum(z.rok)}</dd>
            </dl>
            ${akcijaZadatka(z.stanje)}
        </div>`;
}


// Jedna kartica projekta
function karticaProjekta(p) {
    return `
        <div class="kartica">
            <div class="kartica-vrh">
                <span class="siva">#${p.id_projekta}</span>
                ${bedz(p.status)}
            </div>
            <h3>${p.naziv}</h3>
            <p class="opis">${p.opis}</p>
            <dl>
                <dt>Žanr</dt>       <dd>${p.zanr}</dd>
                <dt>Naručilac</dt>  <dd>${p.narucilac}</dd>
                <dt>Trajanje</dt>   <dd>${p.trajanje}</dd>
                <dt>Rok</dt>        <dd>${datum(p.datum_zavrsetka)}</dd>
                <dt>Budžet</dt>     <dd>${novac(p.ukupni_budzet, p.valuta)}</dd>
            </dl>
        </div>`;
}

/* ---------- STRANE ----------
   Svaka strana je funkcija koja vraća HTML za desni deo ekrana. */
const STRANE = {
    pocetna: () => `
        <h1>Zdravo, ${korisnik.ime}!</h1>
        <p class="podnaslov">Prijavljeni ste kao ${korisnik.uloga}.</p>`,

    zaposleni: () => `
        <h1>Zaposleni</h1>
        <p class="podnaslov">Upravljanje zaposlenima i korisničkim nalozima.</p>
        <div class="uskoro">Ovde će biti spisak zaposlenih.</div>`

        ,

        projekti: () => {
        // Producent vidi samo svoje projekte, projektni menadžer vidi sve
        const lista = korisnik.uloga === 'Producent'
            ? PROJEKTI.filter(p => p.producent === korisnik.id_zaposlenog)
            : PROJEKTI;

        // Samo producent može da kreira projekat (dugme za sada ne radi ništa)
        const dugme = korisnik.uloga === 'Producent'
            ? `<button class="dugme" type="button"><i class="fa-solid fa-plus"></i> Kreiraj projekat</button>`
            : '';

        return `
            <div class="zaglavlje-strane">
                <div>
                    <h1>Filmski projekti</h1>
                    <p class="podnaslov">Ukupno projekata: ${lista.length}</p>
                </div>
                ${dugme}
            </div>
            <div class="grid">
                ${lista.map(karticaProjekta).join('')}
            </div>`;
    },

    budzet: () => `
        <h1>Budžet i rokovi</h1>
        <p class="podnaslov">Planiranje budžeta po fazama i evidencija troškova.</p>
        <div class="uskoro">Ovde će biti budžet po fazama.</div>`,

        faze: () => `
        <h1>Faze produkcije</h1>
        <p class="podnaslov">Definisanje faza i njihovog redosleda za projekat.</p>
        <div class="uskoro">Ovde će biti spisak faza.</div>`,

        zadaci: () => {
        // Zadaci izabranog projekta: projekat → njegove faze → zadaci tih faza
        const projekat = PROJEKTI.find(p => p.id_projekta === izabraniProjekat);
        const faze = FAZE.filter(f => f.projekat === izabraniProjekat);
        const zadaci = ZADACI.filter(z => faze.some(f => f.id_faze === z.faza));
        const danasnji = new Date().toISOString().slice(0, 10);    // npr. '2026-12-17'

        const redovi = zadaci.map(z => {
            const faza = FAZE.find(f => f.id_faze === z.faza);
            const clan = clanZadatka(z.id_zadatka);
            const kasni = z.stanje !== 'Završen' && z.rok < danasnji;
            return `
                <tr>
                    <td><strong>${z.naziv}</strong><br><span class="siva">${faza.naziv}</span></td>
                    <td>${z.vrsta}</td>
                    <td>${clan ? imeZaposlenog(clan) : '<span class="siva">nije dodeljen</span>'}</td>
                    <td class="${kasni ? 'kasni' : ''}">${datum(z.rok)}${kasni ? ' <i class="fa-solid fa-triangle-exclamation"></i>' : ''}</td>
                    <td>${bedz(z.stanje)}</td>
                </tr>`;
        }).join('');

        return `
            <div class="zaglavlje-strane">
                <div>
                    <h1>Zadaci</h1>
                    <p class="podnaslov">Projekat: ${projekat.naziv} · zadataka: ${zadaci.length}</p>
                </div>
                <div class="akcije">
                    <select class="izbor" onchange="izaberiProjekat(this.value)">
                        ${PROJEKTI.map(p => `<option value="${p.id_projekta}" ${p.id_projekta === izabraniProjekat ? 'selected' : ''}>${p.naziv}</option>`).join('')}
                    </select>
                    <button class="dugme" type="button"><i class="fa-solid fa-plus"></i> Novi zadatak</button>
                </div>
            </div>
            <div class="tabela-okvir">
                <table>
                    <thead>
                        <tr><th>Zadatak</th><th>Vrsta</th><th>Član tima</th><th>Rok</th><th>Stanje</th></tr>
                    </thead>
                    <tbody>
                        ${redovi || '<tr><td colspan="5" class="prazno">Ovaj projekat još nema zadataka.</td></tr>'}
                    </tbody>
                </table>
            </div>`;
    },

    pregled: () => `
        <h1>Pregled materijala</h1>
        <p class="podnaslov">Odobravanje predatih materijala ili vraćanje na doradu.</p>
        <div class="uskoro">Ovde će biti materijali koji čekaju pregled.</div>`,

    scenario: () => `
        <h1>Scenario</h1>
        <p class="podnaslov">Verzije scenarija i njihove scene.</p>
        <div class="uskoro">Ovde će biti verzije scenarija.</div>`,

        moji: () => {
        // Zadaci koji su dodeljeni prijavljenom zaposlenom (preko tabele Dodela_zadatka)
        const moji = ZADACI.filter(z => clanZadatka(z.id_zadatka) === korisnik.id_zaposlenog);
        const aktivni = moji.filter(z => z.stanje !== 'Završen');
        const zavrseni = moji.filter(z => z.stanje === 'Završen');
        const nema = '<p class="siva">Nema zadataka.</p>';

        return `
            <h1>Moji zadaci</h1>
            <p class="podnaslov">Aktivnih: ${aktivni.length} · završenih: ${zavrseni.length}</p>

            <h2 class="naslov-sekcije">Aktivni</h2>
            <div class="grid">${aktivni.map(karticaZadatka).join('') || nema}</div>

            <h2 class="naslov-sekcije">Završeni</h2>
            <div class="grid">${zavrseni.map(karticaZadatka).join('') || nema}</div>`;
    },

        

    montaza: () => `
        <h1>Montaža filma</h1>
        <p class="podnaslov">Sastavljanje filma od odobrenih materijala, scenu po scenu.</p>
        <div class="uskoro">Ovde će biti stavke montaže.</div>`
};





/* ---------- PRIKAZ STRANE ----------
   Adresa u pregledaču određuje stranu: index.html#/zaposleni → strana "zaposleni" */
function prikazi() {
    if (!korisnik) return;                  // niko nije prijavljen - nema šta da se prikaže

    const strana = location.hash.replace('#/', '') || 'pocetna';
    const dozvoljene = meniZaUlogu(korisnik.uloga);

    // Meni: jedna stavka za svaku dozvoljenu stranu, trenutna je crna (aktivno)
    $('#navigacija').innerHTML = dozvoljene.map(kljuc => `
        <a href="#/${kljuc}" class="${kljuc === strana ? 'aktivno' : ''}">
            <i class="fa-solid ${STAVKE[kljuc].ikona}"></i><span>${STAVKE[kljuc].naziv}</span>
        </a>`).join('');

    // Zaštita: strana koja nije u meniju ove uloge se ne prikazuje
    if (!dozvoljene.includes(strana) || !STRANE[strana]) {
        $('#sadrzaj').innerHTML = `
            <h1>Nemate pristup</h1>
            <p class="podnaslov">Ova strana nije dostupna za vašu ulogu.</p>`;
        return;
    }

    $('#sadrzaj').innerHTML = STRANE[strana]();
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



// Kad se promeni adresa (klik na stavku menija, ili Nazad u pregledaču), prikaži novu stranu
window.addEventListener('hashchange', prikazi);

