# Vinoljubac

Statički pratilac degustacije za salone Vinoljubca. Trenutni salon je **Vinoljubac Adria** (13. decembar 2026, Hotel Mona Plaza, 13–19h). **Put oko Sveta, vol. 3** (17. oktobar 2026, Fabrika Events) ostaje u arhivi, sa svojim beleškama i ocenama.

Katalog prati [vinoljubac.rs](https://vinoljubac.rs/) i brošuru salona: naziv, proizvođač, zemlja, berba, štand, cena u dinarima i evrima, i slika boce. Aplikacija nema server, nalog ni bazu. Utisci i beleške ostaju u `localStorage` na telefonu, odvojeno po salonu, i mogu da se preuzmu kao običan tekst.

Sledeći salon se dodaje u `src/data/events.ts`: trenutnom se status promeni u `past`, a novi zapis sa statusom `current` ide na početak liste.

## Pokretanje lokalno

Potreban je Node.js.

```bash
npm install
npm run dev
```

Aplikacija sluša na [http://127.0.0.1:43123](http://127.0.0.1:43123).

Produkcioni paket:

```bash
npm run build
npm run preview
```

## Netlify

`netlify.toml` već kaže da se gradi `npm run build` i da se objavljuje samo `dist`, uz SPA preusmerenje na `index.html`.

1. Poveži repozitorijum sa Netlify.
2. Build komanda: `npm run build`.
3. Publish direktorijum: `dist`.
4. Nisu potrebne env promenljive.

Posle prvog učitavanja, manifest i service worker drže katalog i slike u pregledaču ako Wi‑Fi na salonu padne.
