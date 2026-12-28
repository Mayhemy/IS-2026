INSERT INTO korisnici.zaposleni (id_zaposlenog, ime, prezime, email, telefon, datum_zaposlenja, uloga, korisnicko_ime, lozinka, deaktiviran_nalog)
SELECT id, ime, prezime, email, telefon, zaposlen::date, uloga, korisnicko, '$2a$10$EH/q5TpOy.2h8Q.b5GeB6Od4s71esTLBkuwgs40yRG7aiI4oB5zS.', deaktiviran
FROM (VALUES
    (1, 'Ana',    'Jovanovic',  'ana@studio.rs',    '0611111111', '2020-03-01', 'Administrator',      'admin',      false),
    (2, 'Marko',  'Petrovic',   'marko@studio.rs',  '0622222222', '2019-09-15', 'Producent',          'producent',  false),
    (3, 'Jelena', 'Nikolic',    'jelena@studio.rs', '0633333333', '2021-01-10', 'Projektni menadzer', 'menadzer',   false),
    (4, 'Stefan', 'Ilic',       'stefan@studio.rs', '0644444444', '2018-05-20', 'Reditelj',           'reditelj',   false),
    (5, 'Nikola', 'Stojanovic', 'nikola@studio.rs', '0655555555', '2021-06-01', 'Animator',           'animator',   false),
    (6, 'Petar',  'Maric',      'petar@studio.rs',  '0666666666', '2018-01-15', 'Animator',           'bivsi',      true),
    (7, 'Milica', 'Djordjevic', 'milica@studio.rs', '0677777777', '2022-02-01', 'Scenarista',         'scenarista', false),
    (8, 'Ivana',  'Ristic',     'ivana@studio.rs',  '0688888888', '2019-12-01', 'Montazer',           'montazer',   false)
) AS z (id, ime, prezime, email, telefon, zaposlen, uloga, korisnicko, deaktiviran)
ON CONFLICT DO NOTHING;

INSERT INTO projekti.projekat (id_projekta, producent, naziv, zanr, opis, trajanje, narucilac, status, datum_kreiranja, datum_zavrsetka, ukupni_budzet, valuta) VALUES
    (1, 2, 'Lisica i mesec', 'Bajka',     'Kratkometrazni film o lisici koja zeli da dohvati mesec.', '00:12:00', 'RTS',      'U Toku',     '2026-09-01', '2027-03-31', 120000, 'EUR'),
    (2, 2, 'Robot Bata',     'Avantura',  'Serijal o malom robotu koji uci kako da bude prijatelj.',  '00:22:00', 'Netflix',  'U Toku',     '2026-11-20', '2027-12-31', 450000, 'EUR'),
    (3, 2, 'Zimska prica',   'Porodicni', 'Novogodisnja prica o snesku koji ne zeli da se otopi.',    '00:08:30', 'Studio B', 'Zavrsen',    '2025-10-01', '2026-01-15', 60000,  'EUR'),
    (4, 2, 'Zmaj sa Dunava', 'Fantazija', 'Zmaj koji se plasi vode uci da pliva.',                    '00:15:00', 'RTV',      'U Pripremi', '2026-12-20', '2027-12-15', 0,      'EUR')
ON CONFLICT DO NOTHING;

INSERT INTO projekti.clan_produkcionog_tima (zaposleni, projekat, datum_pridruzivanja) VALUES
    (3, 1, '2026-09-01'), (4, 1, '2026-09-01'), (5, 1, '2026-09-01'), (7, 1, '2026-09-01'), (8, 1, '2026-09-01'),
    (3, 2, '2026-11-20'), (7, 2, '2026-11-20'),
    (3, 3, '2025-10-01'),
    (3, 4, '2026-12-20')
ON CONFLICT DO NOTHING;

INSERT INTO projekti.faza_produkcije (id_faze, projekat, naziv, opis, redni_broj, planirani_budzet, planirani_datum_pocetka, planirani_datum_zavrsetka, datum_pocetka, datum_zavrsetka, status) VALUES
    (1,  1, 'Predprodukcija', 'Scenario, storyboard i dizajn likova', 1, 30000,  '2026-09-01', '2026-11-15', '2026-09-01', '2026-11-14', 'Zavrsena'),
    (2,  1, 'Produkcija',     'Animacija svih scena',                 2, 65000,  '2026-11-16', '2027-02-15', '2026-11-16', NULL,         'U Toku'),
    (3,  1, 'Postprodukcija', 'Zvuk i montaza',                       3, 25000,  '2027-02-16', '2027-03-31', NULL,         NULL,         'Planirana'),
    (4,  2, 'Razvoj ideje',   'Koncept i pilot scenario',             1, 40000,  '2026-12-01', '2026-12-20', '2026-12-01', NULL,         'U Toku'),
    (5,  2, 'Dizajn likova',  'Izgled robota i ostalih likova',       2, 80000,  '2027-02-01', '2027-04-30', NULL,         NULL,         'Planirana'),
    (6,  2, 'Animacija',      'Animacija svih epizoda',               3, 250000, '2027-05-03', '2027-10-31', NULL,         NULL,         'Planirana'),
    (7,  3, 'Produkcija',     'Animacija i montaza',                  1, 60000,  '2025-10-01', '2026-01-15', '2025-10-01', '2026-01-12', 'Zavrsena'),
    (8,  4, 'Scenario',       'Pisanje i odobravanje scenarija',      1, 0,      NULL,         NULL,         NULL,         NULL,         'Planirana'),
    (9,  4, 'Dizajn likova',  'Dizajn likova i okruzenja',            2, 0,      NULL,         NULL,         NULL,         NULL,         'Planirana'),
    (10, 4, 'Animacija',      'Animacija svih scena',                 3, 0,      NULL,         NULL,         NULL,         NULL,         'Planirana'),
    (11, 4, 'Montaza',        'Montaza i zvuk',                       4, 0,      NULL,         NULL,         NULL,         NULL,         'Planirana')
ON CONFLICT DO NOTHING;

INSERT INTO projekti.trosak (id_troska, faza, iznos, datum, opis) VALUES
    (1, 1, 18000, '2026-10-01 10:00', 'Honorar scenariste i storyboard-a'),
    (2, 1, 9500,  '2026-11-10 14:30', 'Dizajn likova'),
    (3, 2, 22000, '2026-12-01 09:15', 'Licence za softver za animaciju'),
    (4, 2, 14500, '2026-12-15 12:00', 'Honorari animatora za decembar'),
    (5, 4, 6000,  '2026-12-10 11:00', 'Razvoj koncepta lika'),
    (6, 7, 57200, '2026-01-10 16:00', 'Animacija i montaza po ugovoru')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('korisnici.zaposleni', 'id_zaposlenog'),    (SELECT max(id_zaposlenog) FROM korisnici.zaposleni));
SELECT setval(pg_get_serial_sequence('projekti.projekat', 'id_projekta'),        (SELECT max(id_projekta) FROM projekti.projekat));
SELECT setval(pg_get_serial_sequence('projekti.faza_produkcije', 'id_faze'),     (SELECT max(id_faze) FROM projekti.faza_produkcije));
SELECT setval(pg_get_serial_sequence('projekti.trosak', 'id_troska'),            (SELECT max(id_troska) FROM projekti.trosak));