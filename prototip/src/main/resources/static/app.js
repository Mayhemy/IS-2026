let korisnik = null;
let take = 1;

const DEMO_NALOZI = [
    ['producent', 'Producent'], ['menadzer', 'Projektni menadzer'], ['admin', 'Administrator'], ['reditelj', 'Reditelj'],
    ['animator', 'Animator'], ['scenarista', 'Scenarista'], ['montazer', 'Montazer']
];

const STAVKE = {
    pocetna:  { naziv: 'Pocetna',         ikona: 'fa-house' },
    projekti: { naziv: 'Projekti',        ikona: 'fa-clapperboard' },
    budzet:   { naziv: 'Budzet i rokovi', ikona: 'fa-coins' }
};
const MENI_PO_ULOGAMA = {
    'Producent':          ['pocetna', 'projekti', 'budzet'],
    'Projektni menadzer': ['pocetna', 'projekti']
};
const meniZaUlogu = (uloga) => MENI_PO_ULOGAMA[uloga] || ['pocetna'];

const STRANE = {
    pocetna: async () => {
        const zaglavlje = `
            <h1>Zdravo, ${esc(korisnik.ime)}!</h1>
            <p class="podnaslov">Prijavljeni ste kao ${esc(korisnik.uloga)}.</p>`;
        if (korisnik.uloga === 'Producent') {
            return zaglavlje + `<a class="dugme" href="#/projekti"><i class="fa-solid fa-clapperboard"></i> Moji projekti</a>`;
        }
        if (korisnik.uloga === 'Projektni menadzer') {
            return zaglavlje + await obavestenja();
        }
        return zaglavlje + '<div class="uskoro">Strane za ovu ulogu jos nisu deo prototipa.</div>';
    },

    projekti: async () => {
        const lista = await api('GET', '/projekti');
        return `
            <h1>Filmski projekti</h1>
            <p class="podnaslov">Ukupno projekata: ${lista.length}</p>
            <div class="grid">${lista.map(karticaProjekta).join('')}</div>`;
    },

    budzet: (idProjekta) => stranaBudzet(idProjekta)
};

function karticaProjekta(p) {
    return `
        <div class="kartica">
            <div class="kartica-vrh"><span class="siva">#${p.id}</span>${bedz(p.status)}</div>
            <h3>${esc(p.naziv)}</h3>
            <p class="opis">${esc(p.opis)}</p>
            <dl>
                <dt>Zanr</dt>      <dd>${esc(p.zanr)}</dd>
                <dt>Narucilac</dt> <dd>${esc(p.narucilac)}</dd>
                <dt>Trajanje</dt>  <dd>${esc(p.trajanje)}</dd>
                <dt>Rok</dt>       <dd>${datum(p.datumZavrsetka)}</dd>
                <dt>Budzet</dt>    <dd>${p.ukupniBudzet > 0 ? novac(p.ukupniBudzet, p.valuta) : 'nije postavljen'}</dd>
            </dl>
            ${korisnik.uloga === 'Producent'
                ? `<a class="dugme siroko" href="#/budzet/${p.id}"><i class="fa-solid fa-coins"></i> Budzet i rokovi</a>`
                : ''}
        </div>`;
}

async function obavestenja() {
    const lista = await api('GET', '/obavestenja');
    if (lista.some((o) => !o.procitano)) {
        api('POST', '/obavestenja/procitana').catch(() => {});
    }
    return `
        <h2 class="naslov-sekcije">Obavestenja</h2>
        ${lista.map((o) => `
            <div class="kartica obavestenje">
                <div class="kartica-vrh">
                    <span class="siva">${datum(o.datumSlanja)}</span>
                    ${o.procitano ? '' : '<span class="bedz taman">Novo</span>'}
                </div>
                <h3>${esc(o.naslov)}</h3>
                <p>${esc(o.tekst)}</p>
            </div>`).join('') || '<p class="siva">Nemate obavestenja.</p>'}`;
}

let redniBrojPrikaza = 0;

async function prikazi() {
    if (!korisnik) return;
    const [strana, parametar] = (location.hash.replace('#/', '') || 'pocetna').split('/');
    const dozvoljene = meniZaUlogu(korisnik.uloga);

    $('#navigacija').innerHTML = dozvoljene.map((kljuc) => `
        <a href="#/${kljuc}" class="${kljuc === strana ? 'aktivno' : ''}">
            <i class="fa-solid ${STAVKE[kljuc].ikona}"></i><span>${STAVKE[kljuc].naziv}</span>
        </a>`).join('');

    const ovaj = ++redniBrojPrikaza;
    let html;
    if (!dozvoljene.includes(strana)) {
        html = '<h1>Nemate pristup</h1><p class="podnaslov">Ova strana nije dostupna za vasu ulogu.</p>';
    } else {
        try {
            html = await STRANE[strana](parametar);
        } catch (greska) {
            html = `<h1>Greska</h1><p class="podnaslov">${esc(greska.message)}</p>`;
        }
    }
    if (ovaj === redniBrojPrikaza) {
        $('#sadrzaj').innerHTML = html;
    }
}
window.addEventListener('hashchange', prikazi);

function otvoriAplikaciju(prijavljeni) {
    korisnik = prijavljeni;
    $('#login-ekran').hidden = true;
    $('#aplikacija').hidden = false;
    $('#ime-korisnika').textContent = `${korisnik.ime} ${korisnik.prezime}`;
    $('#uloga-korisnika').textContent = korisnik.uloga;
    prikazi();
}

function otvoriPrijavu(poruka = '') {
    korisnik = null;
    postaviTake(1);
    if ($('#dijalog').open) $('#dijalog').close();
    $('#login-forma').reset();
    $('#login-greska').textContent = poruka;
    $('#sadrzaj').innerHTML = '';
    $('#aplikacija').hidden = true;
    $('#login-ekran').hidden = false;
}

function postaviTake(broj) {
    take = broj;
    $('#take-broj').textContent = take;
}

$('#login-forma').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const prijavljeni = await api('POST', '/prijava', {
            korisnickoIme: $('#korisnicko').value,
            lozinka: $('#lozinka').value
        });
        history.replaceState(null, '', '#/pocetna');
        otvoriAplikaciju(prijavljeni);
    } catch (greska) {
        $('#login-greska').textContent = greska.message;
        postaviTake(take + 1);
        const klapa = $('#login-forma');
        klapa.classList.remove('trese');
        void klapa.offsetWidth;
        klapa.classList.add('trese');
    }
});

$('#odjava').addEventListener('click', async () => {
    await api('POST', '/odjava').catch(() => {});
    history.replaceState(null, '', '#');
    otvoriPrijavu();
});

document.addEventListener('sesija-istekla', () => {
    if (korisnik) otvoriPrijavu('Sesija je istekla. Prijavite se ponovo.');
});

$('#zaboravljena-lozinka').addEventListener('click', () => {
    $('#login-greska').textContent = 'Promena lozinke nije deo prototipa. Obratite se administratoru.';
});

$('#demo-cipovi').innerHTML = DEMO_NALOZI
    .map(([nalog, uloga]) => `<button type="button" data-nalog="${nalog}">${uloga}</button>`).join('');
$('#demo-cipovi').addEventListener('click', (e) => {
    const nalog = e.target.dataset.nalog;
    if (!nalog) return;
    $('#korisnicko').value = nalog;
    $('#lozinka').value = 'lozinka123';
});

const danas = new Date();
$('#danasnji-datum').textContent = `${danas.getDate()}.${danas.getMonth() + 1}.`;

api('GET', '/korisnik').then(otvoriAplikaciju, (greska) => otvoriPrijavu(greska.status === 401 ? '' : greska.message));