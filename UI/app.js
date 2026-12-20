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

// '2027-03-31' → '31.03.2027.'   i   '2026-12-16 15:45' → '16.12.2026. 15:45'
function datum(d) {
    if (!d) return '—';
    const [dan_deo, vreme] = d.split(' ');
    const [godina, mesec, dan] = dan_deo.split('-');
    return `${dan}.${mesec}.${godina}.` + (vreme ? ' ' + vreme : '');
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
               'Predat Na Pregled': 'isprekidan', 'Za Doradu': 'prugast',
        // Stanje_materijala (materijal, scenario, montaža)
        'U Izradi': 'prazan', 'Predat': 'isprekidan', 'U Pregledu': 'svetao',
        'Odobren': 'okvir', 'Vraćen Na Doradu': 'prugast',
        // Status naloga zaposlenog
        'Aktivan': 'okvir', 'Deaktiviran': 'prazan', 'Zaključan': 'prugast'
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

// Padajući meni za izbor projekta (koristi se na više strana).
// lista = projekti koje korisnik sme da vidi
function izborProjekta(lista) {
    // Ako izabrani projekat nije u listi (npr. drugi korisnik), uzmi prvi
    if (!lista.some(p => p.id_projekta === izabraniProjekat)) {
        izabraniProjekat = lista[0].id_projekta;
    }
    return `
        <select class="izbor" onchange="izaberiProjekat(this.value)">
            ${lista.map(p => `<option value="${p.id_projekta}" ${p.id_projekta === izabraniProjekat ? 'selected' : ''}>${p.naziv}</option>`).join('')}
        </select>`;
}

// Projekti koje prijavljeni korisnik vidi: producent samo svoje, ostali sve
function vidljiviProjekti() {
    return korisnik.uloga === 'Producent'
        ? PROJEKTI.filter(p => p.producent === korisnik.id_zaposlenog)
        : PROJEKTI;
}

// 131900000 → '131.9 MB'
function velicina(bajtovi) {
    return (bajtovi / 1000000).toFixed(1) + ' MB';
}

// '00:03:40' → 220 sekundi, i obrnuto
function uSekunde(vreme) {
    const [h, m, s] = vreme.split(':').map(Number);
    return h * 3600 + m * 60 + s;
}
function uVreme(sekunde) {
    const dvocifreno = (n) => String(n).padStart(2, '0');
    return `${dvocifreno(Math.floor(sekunde / 3600))}:${dvocifreno(Math.floor(sekunde % 3600 / 60))}:${dvocifreno(sekunde % 60)}`;
}

// Istorija verzija (materijala ili scenarija): od najnovije ka najstarijoj, sa odlukom ako postoji
function istorijaVerzija(verzije) {
    return verzije
        .slice()                                              // kopija, da ne menjamo originalni redosled
        .sort((a, b) => b.broj_verzije - a.broj_verzije)
        .map(v => {
            const odluka = ODLUKE.find(o => o.verzija === v.id_verzije);
            const fajlovi = FAJLOVI.filter(f => f.verzija === v.id_verzije);
            return `
                <div class="verzija ${odluka ? (odluka.odobren ? 'odobrena' : 'vracena') : 'ceka'}">
                    <div class="verzija-vrh">
                        <strong>Verzija ${v.broj_verzije}</strong>
                        <span class="siva">${imeZaposlenog(v.autor)} · ${datum(v.datum_predaje)}</span>
                    </div>
                    ${v.napomena ? `<p>${v.napomena}</p>` : ''}
                    ${fajlovi.map(f => `<div class="fajl"><i class="fa-regular fa-file"></i> ${f.naziv_fajla} <span class="siva">${velicina(f.velicina)}</span></div>`).join('')}
                    <p class="odluka">${odluka
                        ? `<i class="fa-solid ${odluka.odobren ? 'fa-check' : 'fa-rotate-left'}"></i> ${odluka.odobren ? 'Odobreno' : 'Vraćeno na doradu'} (${imeZaposlenog(odluka.odgovorni)}): ${odluka.komentar}`
                        : '<i class="fa-regular fa-hourglass-half"></i> Čeka odluku'}</p>
                </div>`;
        }).join('');
}

// Polje za komentar + dugmad "Vrati na doradu" i "Odobri" (za sada ne rade ništa)
function odlukaForma() {
    return `
        <div class="odluka-forma">
            <label>Komentar</label>
            <textarea placeholder="Obavezan ako se vraća na doradu - šta treba ispraviti?"></textarea>
            <div class="akcije desno">
                <button class="dugme svetlo" type="button"><i class="fa-solid fa-rotate-left"></i> Vrati na doradu</button>
                <button class="dugme" type="button"><i class="fa-solid fa-check"></i> Odobri</button>
            </div>
        </div>`;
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

        zaposleni: () => {
        const redovi = ZAPOSLENI.map(z => {
            const status = z.deaktiviran_nalog ? 'Deaktiviran'
                         : zakljucaniNalozi.includes(z.korisnicko_ime) ? 'Zaključan'
                         : 'Aktivan';
            return `
                <tr>
                    <td><strong>${z.ime} ${z.prezime}</strong><br><span class="siva">${z.email}</span></td>
                    <td>${z.uloga}</td>
                    <td>${z.korisnicko_ime}</td>
                    <td>${z.telefon}</td>
                    <td>${datum(z.datum_zaposlenja)}</td>
                    <td>${bedz(status)}</td>
                    <td class="desno">
                        <div class="akcije desno">
                            <button class="dugme malo svetlo" type="button"><i class="fa-solid fa-pen"></i> Izmeni</button>
                            <button class="dugme malo ${z.deaktiviran_nalog ? '' : 'svetlo'}" type="button">${z.deaktiviran_nalog ? 'Aktiviraj' : 'Deaktiviraj'}</button>
                        </div>
                    </td>
                </tr>`;
        }).join('');

        return `
            <div class="zaglavlje-strane">
                <div>
                    <h1>Zaposleni</h1>
                    <p class="podnaslov">Upravljanje zaposlenima i korisničkim nalozima · ukupno: ${ZAPOSLENI.length}</p>
                </div>
                <button class="dugme" type="button"><i class="fa-solid fa-user-plus"></i> Novi zaposleni</button>
            </div>
            <div class="tabela-okvir">
                <table>
                    <thead>
                        <tr><th>Ime i prezime</th><th>Uloga</th><th>Korisničko ime</th><th>Telefon</th><th>Zaposlen</th><th>Nalog</th><th></th></tr>
                    </thead>
                    <tbody>${redovi}</tbody>
                </table>
            </div>`;
    }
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

        budzet: () => {
        const izbor = izborProjekta(vidljiviProjekti());
        const projekat = PROJEKTI.find(p => p.id_projekta === izabraniProjekat);
        const faze = FAZE.filter(f => f.projekat === izabraniProjekat).sort((a, b) => a.redni_broj - b.redni_broj);
        const troskovi = TROSKOVI.filter(t => faze.some(f => f.id_faze === t.faza));

        const utrosenoFaze = (idFaze) => TROSKOVI.filter(t => t.faza === idFaze).reduce((zbir, t) => zbir + t.iznos, 0);
        const utroseno = troskovi.reduce((zbir, t) => zbir + t.iznos, 0);
        const rasporedjeno = faze.reduce((zbir, f) => zbir + f.planirani_budzet, 0);

        const redoviFaza = faze.map(f => {
            const u = utrosenoFaze(f.id_faze);
            const procenat = f.planirani_budzet ? Math.round(u / f.planirani_budzet * 100) : 0;
            return `
                <tr>
                    <td><strong>${f.naziv}</strong></td>
                    <td>${bedz(f.status)}</td>
                    <td>${datum(f.planirani_datum_pocetka)} – ${datum(f.planirani_datum_zavrsetka)}</td>
                    <td>${novac(f.planirani_budzet, projekat.valuta)}</td>
                    <td>${novac(u, projekat.valuta)}</td>
                    <td class="sirina-progresa">
                        <div class="progres ${procenat > 100 ? 'preko' : ''}"><div style="width:${Math.min(procenat, 100)}%"></div></div>
                        <span class="siva">${procenat}%</span>
                    </td>
                </tr>`;
        }).join('');

        const redoviTroskova = troskovi
            .slice().sort((a, b) => b.datum.localeCompare(a.datum))
            .map(t => `
                <tr>
                    <td>${datum(t.datum)}</td>
                    <td>${FAZE.find(f => f.id_faze === t.faza).naziv}</td>
                    <td>${t.opis}</td>
                    <td class="desno"><strong>${novac(t.iznos, projekat.valuta)}</strong></td>
                </tr>`).join('');

        return `
            <div class="zaglavlje-strane">
                <div>
                    <h1>Budžet i rokovi</h1>
                    <p class="podnaslov">Projekat: ${projekat.naziv} · rok završetka: ${datum(projekat.datum_zavrsetka)}</p>
                </div>
                <div class="akcije">
                    ${izbor}
                    <button class="dugme svetlo" type="button"><i class="fa-solid fa-pen-ruler"></i> Planiraj budžet</button>
                    <button class="dugme" type="button"><i class="fa-solid fa-plus"></i> Dodaj trošak</button>
                </div>
            </div>

            <div class="statistika">
                <div class="kartica stat"><span class="siva">Ukupni budžet</span><strong>${novac(projekat.ukupni_budzet, projekat.valuta)}</strong></div>
                <div class="kartica stat"><span class="siva">Utrošeno</span><strong>${novac(utroseno, projekat.valuta)}</strong></div>
                <div class="kartica stat"><span class="siva">Preostalo</span><strong>${novac(projekat.ukupni_budzet - utroseno, projekat.valuta)}</strong></div>
                <div class="kartica stat"><span class="siva">Neraspoređeno po fazama</span><strong>${novac(projekat.ukupni_budzet - rasporedjeno, projekat.valuta)}</strong></div>
            </div>

            <h2 class="naslov-sekcije">Po fazama</h2>
            <div class="tabela-okvir">
                <table>
                    <thead><tr><th>Faza</th><th>Status</th><th>Planirani period</th><th>Planirano</th><th>Utrošeno</th><th>Iskorišćenost</th></tr></thead>
                    <tbody>${redoviFaza || '<tr><td colspan="6" class="prazno">Projekat još nema faza.</td></tr>'}</tbody>
                </table>
            </div>

            <h2 class="naslov-sekcije">Troškovi</h2>
            <div class="tabela-okvir">
                <table>
                    <thead><tr><th>Datum</th><th>Faza</th><th>Opis</th><th class="desno">Iznos</th></tr></thead>
                    <tbody>${redoviTroskova || '<tr><td colspan="4" class="prazno">Nema evidentiranih troškova.</td></tr>'}</tbody>
                </table>
            </div>`;
    },

    faze: () => {
        const izbor = izborProjekta(vidljiviProjekti());
        const projekat = PROJEKTI.find(p => p.id_projekta === izabraniProjekat);
        const faze = FAZE.filter(f => f.projekat === izabraniProjekat).sort((a, b) => a.redni_broj - b.redni_broj);

        const stavke = faze.map((f, i) => `
            <li>
                <span class="redni-broj">${f.redni_broj}</span>
                <div class="faza-sadrzaj">
                    <div class="faza-vrh"><strong>${f.naziv}</strong> ${bedz(f.status)}</div>
                    <p class="siva">${f.opis}</p>
                    <p class="siva">
                        Plan: ${datum(f.planirani_datum_pocetka)} – ${datum(f.planirani_datum_zavrsetka)}
                        · Stvarno: ${datum(f.datum_pocetka)} – ${datum(f.datum_zavrsetka)}
                    </p>
                </div>
                <div class="akcije">
                    <button class="dugme malo svetlo" type="button" title="Pomeri gore" ${i === 0 ? 'disabled' : ''}><i class="fa-solid fa-arrow-up"></i></button>
                    <button class="dugme malo svetlo" type="button" title="Pomeri dole" ${i === faze.length - 1 ? 'disabled' : ''}><i class="fa-solid fa-arrow-down"></i></button>
                    <button class="dugme malo svetlo" type="button" title="Izmeni"><i class="fa-solid fa-pen"></i></button>
                    <button class="dugme malo svetlo" type="button" title="Obriši"><i class="fa-solid fa-trash"></i></button>
                </div>
            </li>`).join('');

        return `
            <div class="zaglavlje-strane">
                <div>
                    <h1>Faze produkcije</h1>
                    <p class="podnaslov">Projekat: ${projekat.naziv} · faza: ${faze.length}</p>
                </div>
                <div class="akcije">
                    ${izbor}
                    <button class="dugme" type="button"><i class="fa-solid fa-plus"></i> Dodaj fazu</button>
                </div>
            </div>
            ${faze.length
                ? `<ul class="lista-faza">${stavke}</ul>
                   <div class="akcije desno razmak"><button class="dugme" type="button"><i class="fa-solid fa-check"></i> Potvrdi faze</button></div>`
                : '<div class="uskoro">Projekat nema faza. Dodajte prvu fazu.</div>'}`;
    },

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

        pregled: () => {
        // Materijali izabranog projekta: projekat → faze → zadaci → materijali
        const izbor = izborProjekta(vidljiviProjekti());
        const projekat = PROJEKTI.find(p => p.id_projekta === izabraniProjekat);
        const faze = FAZE.filter(f => f.projekat === izabraniProjekat);
        const zadaci = ZADACI.filter(z => faze.some(f => f.id_faze === z.faza));
        const materijali = MATERIJALI.filter(m => zadaci.some(z => z.id_zadatka === m.zadatak));

        const cekaju = materijali.filter(m => m.stanje === 'Predat' || m.stanje === 'U Pregledu');
        const ostali = materijali.filter(m => !cekaju.includes(m));

        const karticaZaPregled = (m) => {
            const zadatak = ZADACI.find(z => z.id_zadatka === m.zadatak);
            const verzije = VERZIJE_MATERIJALA.filter(v => v.materijal === m.id_materijala);
            return `
                <div class="kartica">
                    <div class="kartica-vrh">
                        <span class="siva">${m.tip} · zadatak: ${zadatak.naziv}</span>
                        ${bedz(m.stanje)}
                    </div>
                    <h3>${m.naziv}</h3>
                    ${istorijaVerzija(verzije)}
                    ${odlukaForma()}
                </div>`;
        };

        const redoviOstalih = ostali.map(m => {
            const zadatak = ZADACI.find(z => z.id_zadatka === m.zadatak);
            const verzije = VERZIJE_MATERIJALA.filter(v => v.materijal === m.id_materijala);
            return `
                <tr>
                    <td><strong>${m.naziv}</strong><br><span class="siva">${m.tip}</span></td>
                    <td>${zadatak.naziv}</td>
                    <td>${verzije.length ? 'v' + verzije.length : '—'}</td>
                    <td>${bedz(m.stanje)}</td>
                </tr>`;
        }).join('');

        return `
            <div class="zaglavlje-strane">
                <div>
                    <h1>Pregled materijala</h1>
                    <p class="podnaslov">Projekat: ${projekat.naziv} · čeka pregled: ${cekaju.length}</p>
                </div>
                ${izbor}
            </div>

            <h2 class="naslov-sekcije">Čeka pregled</h2>
            <div class="kolona">${cekaju.map(karticaZaPregled).join('') || '<p class="siva">Nema materijala koji čekaju pregled.</p>'}</div>

            <h2 class="naslov-sekcije">Ostali materijali</h2>
            <div class="tabela-okvir">
                <table>
                    <thead><tr><th>Materijal</th><th>Zadatak</th><th>Verzija</th><th>Stanje</th></tr></thead>
                    <tbody>${redoviOstalih || '<tr><td colspan="4" class="prazno">Nema drugih materijala.</td></tr>'}</tbody>
                </table>
            </div>`;
    },

    scenario: () => {
        const izbor = izborProjekta(vidljiviProjekti());
        const projekat = PROJEKTI.find(p => p.id_projekta === izabraniProjekat);
        const verzije = VERZIJE_SCENARIJA
            .filter(v => v.projekat === izabraniProjekat)
            .sort((a, b) => b.broj_verzije - a.broj_verzije);       // najnovija prva
        const cekaOdluku = verzije.some(v => v.stanje === 'Predat');

        // Scenarista pravi novu verziju (ne može dok prethodna čeka odluku reditelja)
        const dugme = korisnik.uloga === 'Scenarista'
            ? `<button class="dugme" type="button" ${cekaOdluku ? 'disabled title="Prethodna verzija čeka odluku reditelja"' : ''}>
                   <i class="fa-solid fa-plus"></i> ${verzije.length ? 'Nova verzija' : 'Kreiraj scenario'}</button>`
            : '';

        const karticaVerzije = (v) => {
            const odluka = ODLUKE.find(o => o.verzija === v.id_verzije);
            const scene = SCENE.filter(s => s.verzija === v.id_verzije).sort((a, b) => a.redni_broj - b.redni_broj);
            const ukupno = uVreme(scene.reduce((zbir, s) => zbir + uSekunde(s.trajanje), 0));
            return `
                <div class="kartica">
                    <div class="kartica-vrh">
                        <span class="siva">${imeZaposlenog(v.autor)} · ${datum(v.datum_predaje)} · scena: ${scene.length} · trajanje: ${ukupno}</span>
                        ${bedz(v.stanje)}
                    </div>
                    <h3>Verzija ${v.broj_verzije}</h3>
                    <p class="opis">${v.napomena}</p>
                    ${odluka ? `<p class="odluka"><i class="fa-solid fa-comment"></i> ${imeZaposlenog(odluka.odgovorni)}: ${odluka.komentar}</p>` : ''}
                    ${scene.map(s => `
                        <div class="scena">
                            <div class="verzija-vrh"><strong>Scena ${s.redni_broj}: ${s.naziv}</strong><span class="siva">${s.trajanje}</span></div>
                            <span class="siva">Lokacija: ${s.lokacija} · Likovi: ${s.likovi}</span>
                            <p>${s.opis}</p>
                            ${s.dijalog ? `<p class="dijalog">${s.dijalog}</p>` : ''}
                        </div>`).join('')}
                    ${korisnik.uloga === 'Reditelj' && v.stanje === 'Predat' ? odlukaForma() : ''}
                </div>`;
        };

        return `
            <div class="zaglavlje-strane">
                <div>
                    <h1>Scenario</h1>
                    <p class="podnaslov">Projekat: ${projekat.naziv} · verzija: ${verzije.length}</p>
                </div>
                <div class="akcije">${izbor}${dugme}</div>
            </div>
            <div class="kolona">${verzije.map(karticaVerzije).join('') || '<div class="uskoro">Scenario za ovaj projekat još ne postoji.</div>'}</div>`;
    },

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

        

        montaza: () => {
        const izbor = izborProjekta(vidljiviProjekti());
        const projekat = PROJEKTI.find(p => p.id_projekta === izabraniProjekat);
        const montaza = MONTAZE.find(m => m.projekat === izabraniProjekat);

        // Scene iz poslednje ODOBRENE verzije scenarija
        const odobrena = VERZIJE_SCENARIJA
            .filter(v => v.projekat === izabraniProjekat && v.stanje === 'Odobren')
            .sort((a, b) => b.broj_verzije - a.broj_verzije)[0];
        const scene = odobrena ? SCENE.filter(s => s.verzija === odobrena.id_verzije).sort((a, b) => a.redni_broj - b.redni_broj) : [];

        // Odobreni materijali ovog projekta
        const faze = FAZE.filter(f => f.projekat === izabraniProjekat);
        const zadaci = ZADACI.filter(z => faze.some(f => f.id_faze === z.faza));
        const materijali = MATERIJALI.filter(m => m.stanje === 'Odobren' && zadaci.some(z => z.id_zadatka === m.zadatak));

        const stavke = montaza ? STAVKE_MONTAZE.filter(s => s.montaza === montaza.id_montaze).sort((a, b) => a.redni_broj - b.redni_broj) : [];
        const redovi = stavke.map(s => {
            const scena = SCENE.find(sc => sc.id_scene === s.scena);
            return `
                <tr>
                    <td>${s.redni_broj}</td>
                    <td><strong>${scena.naziv}</strong></td>
                    <td>${s.pocetak}</td>
                    <td>${s.kraj}</td>
                    <td>${uVreme(uSekunde(s.kraj) - uSekunde(s.pocetak))}</td>
                </tr>`;
        }).join('');
        const nisuUMontazi = scene.filter(sc => !stavke.some(s => s.scena === sc.id_scene));

        return `
            <div class="zaglavlje-strane">
                <div>
                    <h1>Montaža filma</h1>
                    <p class="podnaslov">Projekat: ${projekat.naziv} · ${montaza ? 'stanje montaže: ' + montaza.stanje : 'montaža još nije započeta'}</p>
                </div>
                <div class="akcije">
                    ${izbor}
                    <button class="dugme svetlo" type="button"><i class="fa-solid fa-plus"></i> Dodaj stavku</button>
                    <button class="dugme" type="button"><i class="fa-solid fa-upload"></i> Predaj montažu</button>
                </div>
            </div>

            <h2 class="naslov-sekcije">Stavke montaže</h2>
            <div class="tabela-okvir">
                <table>
                    <thead><tr><th>#</th><th>Scena</th><th>Početak</th><th>Kraj</th><th>Trajanje</th></tr></thead>
                    <tbody>${redovi || '<tr><td colspan="5" class="prazno">Montaža nema stavki.</td></tr>'}</tbody>
                </table>
            </div>

            <div class="grid razmak">
                <div class="kartica">
                    <h3>Scene koje nisu u montaži</h3>
                    ${nisuUMontazi.map(s => `<div class="scena"><strong>Scena ${s.redni_broj}: ${s.naziv}</strong> <span class="siva">${s.trajanje}</span></div>`).join('')
                        || '<p class="siva">Sve scene iz odobrenog scenarija su u montaži.</p>'}
                </div>
                <div class="kartica">
                    <h3>Odobreni materijali</h3>
                    ${materijali.map(m => `<div class="scena"><strong>${m.naziv}</strong><br><span class="siva">${m.tip}</span></div>`).join('')
                        || '<p class="siva">Nema odobrenih materijala.</p>'}
                </div>
            </div>`;
    }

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

