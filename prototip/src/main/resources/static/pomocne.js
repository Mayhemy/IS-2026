const $ = (selektor) => document.querySelector(selektor);

class GreskaServera extends Error {
    constructor(status, odgovor) {
        super(odgovor.poruka || 'Doslo je do greske na serveru.');
        this.status = status;
        this.kod = odgovor.kod;
        this.polja = odgovor.polja || {};
    }
}

async function api(metod, putanja, telo) {
    let odgovor;
    try {
        odgovor = await fetch('/api' + putanja, {
            method: metod,
            headers: telo ? { 'Content-Type': 'application/json' } : {},
            body: telo ? JSON.stringify(telo) : undefined
        });
    } catch {
        throw new GreskaServera(0, { poruka: 'Server nije dostupan. Proverite da li je pokrenut.' });
    }
    const tekst = await odgovor.text();
    let podaci = null;
    try {
        podaci = tekst ? JSON.parse(tekst) : null;
    } catch {
    }
    if (!odgovor.ok) {
        if (podaci?.kod === 'NIJE_PRIJAVLJEN') {
            document.dispatchEvent(new Event('sesija-istekla'));
        }
        throw new GreskaServera(odgovor.status, podaci || {});
    }
    return podaci;
}

function esc(tekst) {
    return String(tekst ?? '').replace(/[&<>"']/g, (znak) => `&#${znak.charCodeAt(0)};`);
}

function datum(d) {
    if (!d) return '—';
    const [danDeo, vreme] = d.split('T');
    const [godina, mesec, dan] = danDeo.split('-');
    return `${dan}.${mesec}.${godina}.` + (vreme ? ' ' + vreme.slice(0, 5) : '');
}

function novac(iznos, valuta) {
    return iznos.toLocaleString('de-DE', { maximumFractionDigits: 2 }) + ' ' + esc(valuta);
}

function bedz(status) {
    const klase = {
        'U Pripremi': 'svetao', 'U Toku': 'taman', 'Zavrsen': 'okvir',
        'Planirana': 'prazan', 'Zavrsena': 'okvir'
    };
    return `<span class="bedz ${klase[status] || ''}">${esc(status)}</span>`;
}

function potvrda(tekst) {
    $('#potvrda').textContent = tekst;
    $('#potvrda').hidden = false;
    clearTimeout(potvrda.tajmer);
    potvrda.tajmer = setTimeout(() => { $('#potvrda').hidden = true; }, 3500);
}

function polje(naziv, natpis, kontrola) {
    return `
        <label class="polje" data-polje="${naziv}">
            <span>${natpis}</span>
            ${kontrola}
            <small></small>
        </label>`;
}

function opcije(lista, izabrana) {
    return lista.map(([vrednost, natpis]) =>
        `<option value="${esc(vrednost)}" ${String(vrednost) === String(izabrana ?? '') ? 'selected' : ''}>${esc(natpis)}</option>`).join('');
}

const broj = (vrednost) => vrednost === '' ? null : Number(vrednost);
const iliNull = (vrednost) => vrednost || null;

function formular({ naslov, uvod = '', sadrzaj, dugme, sirok = false, posalji, priOtvaranju }) {
    const dijalog = $('#dijalog');
    dijalog.className = sirok ? 'sirok' : '';
    dijalog.innerHTML = `
        <form novalidate>
            <h2 id="dijalog-naslov">${esc(naslov)}</h2>
            ${uvod ? `<p class="uvod">${esc(uvod)}</p>` : ''}
            <p class="greska-formulara" role="alert"></p>
            ${sadrzaj}
            <div class="akcije desno">
                <button class="dugme svetlo" type="button" data-odustani>Odustani</button>
                <button class="dugme" type="submit">${esc(dugme)}</button>
            </div>
        </form>`;
    const forma = dijalog.querySelector('form');
    forma.addEventListener('input', (e) => e.target.closest('.polje')?.classList.remove('neispravno'));
    priOtvaranju?.(forma);

    return new Promise((resolve) => {
        const zatvori = (rezultat) => { dijalog.oncancel = null; dijalog.close(); resolve(rezultat); };
        dijalog.oncancel = (e) => { e.preventDefault(); zatvori(null); };
        forma.querySelector('[data-odustani]').onclick = () => zatvori(null);
        forma.onsubmit = async (e) => {
            e.preventDefault();
            const dugmePotvrde = forma.querySelector('[type=submit]');
            dugmePotvrde.disabled = true;
            try {
                zatvori(await posalji(Object.fromEntries(new FormData(forma))));
            } catch (greska) {
                oznaciGreske(forma, greska);
                dugmePotvrde.disabled = false;
            }
        };
        dijalog.showModal();
        forma.querySelector('input, select, textarea')?.focus();
    });
}

function oznaciGreske(forma, greska) {
    forma.querySelector('.greska-formulara').textContent = greska.message;
    forma.querySelectorAll('.polje').forEach((p) => {
        const poruka = greska.polja?.[p.dataset.polje];
        p.classList.toggle('neispravno', Boolean(poruka));
        p.querySelector('small').textContent = poruka || '';
    });
    forma.querySelector('.neispravno')?.querySelector('input, select, textarea').focus();
}

function upit(naslov, poruka, akcije) {
    const dijalog = $('#dijalog');
    dijalog.className = '';
    dijalog.innerHTML = `
        <h2 id="dijalog-naslov"><i class="fa-solid fa-triangle-exclamation"></i> ${esc(naslov)}</h2>
        <p class="uvod">${esc(poruka)}</p>
        <div class="akcije desno">
            ${akcije.map(([vrednost, natpis], i) =>
                `<button class="dugme ${i === akcije.length - 1 ? '' : 'svetlo'}" type="button" data-akcija="${vrednost}">${esc(natpis)}</button>`).join('')}
        </div>`;
    return new Promise((resolve) => {
        const zatvori = (rezultat) => { dijalog.oncancel = null; dijalog.close(); resolve(rezultat); };
        dijalog.oncancel = (e) => { e.preventDefault(); zatvori(null); };
        dijalog.querySelectorAll('[data-akcija]').forEach((d) => { d.onclick = () => zatvori(d.dataset.akcija); });
        dijalog.showModal();
    });
}