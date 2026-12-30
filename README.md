# Spokojna – strona sali bankietowej i restauracji (Łomża)

Statyczna strona (HTML/CSS/JS, bez builda i bez frameworka). Działa po otwarciu `index.html` albo z dowolnego hostingu statycznego (Vercel: bez konfiguracji, `index.html` jest w katalogu głównym).

Klient: Restauracja Spokojna + Spokojna Wedding, ul. Spokojna 9c, 18-400 Łomża.
Instagram: @restauracjaspokojna, @restauracjaspokojna_wedding · Facebook: /restauracjaspokojna

## Struktura
```
index.html          całą treść strony (sekcje po kolei, opisane komentarzami <!-- ... -->)
css/style.css       wszystkie style; zmienne kolorów na górze (:root i html[data-theme="czekolada"])
js/site.js          interakcje: nawigacja, menu mobilne, karty okazji, galeria (lightbox), formularz → WhatsApp,
                    karta menu (dane MENU), lunch dnia (dane LUNCH), oś czasu, FAQ, migotanie sufitu
js/motion-kit.js    animacje pojawiania się (atrybuty data-appear, data-split, data-stagger …)
js/lenis.min.js     płynne przewijanie (lokalna kopia)
img/                zdjęcia WebP
fonts/              Satoshi (400/500/700) + Instrument Serif Italic (lokalnie, bez Google Fonts)
```

## Sekcje (kolejność w index.html)
Hero (pełny ekran, karta „Dziś na lunch”) → „Sala na Wasze święto / Stół na każdy dzień” (dwa wejścia) → okazje (rozkładane karty) → sala (galeria, ciemne tło) → kuchnia → 3 kroki (oś czasu) → opinie Google → „Sprawdź termin” (formularz → WhatsApp) → restauracja → karta menu → lunch dnia → zdjęcia dań → FAQ → zakończenie → stopka.

## Gdzie co zmieniać
- **Lunch dnia:** obiekt `LUNCH` na początku `js/site.js` (data, godziny, zupy, dania). Zdjęcie: `img/lunch.webp` i `img/lunch-thumb.webp`. Lunch: pn–pt 11:00–17:00, zestaw 34 zł.
- **Karta menu:** tablica `MENU` w `js/site.js` (kategorie, pozycje, opisy, ceny, zdjęcie kategorii). Źródło: karta restauracji z Instagrama (marzec 2026).
- **Kolory:** zmienne w `css/style.css`. Aktywny motyw to `data-theme="czekolada"` na `<html>` (brązowy gradient na przyciskach, szampańskie akcenty).
- **Telefon / WhatsApp:** przyjęcia `784 987 975` (także WhatsApp w `js/site.js`, stała `WA`), restauracja `694 125 702`.
- **Fonty:** Satoshi (całość) + Instrument Serif Italic tylko jako akcenty (max 3 na stronie).

## Do potwierdzenia z klientem
- Liczba miejsc w sali bankietowej (placeholder w sekcji sali i w FAQ).
- Czy numer 784 987 975 ma WhatsApp.
- Godziny restauracji w czwartki–soboty (na stronie: „Codziennie od 11:00”).
- Punkty w rozwijanych kartach okazji są przykładowe (np. „Faktura na firmę”, „Scena i parkiet”).
- Aktualność cen w karcie (karta z marca 2026).
- Polityka prywatności i regulamin (w stopce tylko tekst, bez stron).

## Zdjęcia
- Zdjęcia sali, wesel, dań i wnętrza pochodzą z Instagrama klienta.
- **Wygenerowane w AI (do akceptacji klienta):** hero `img/hero-wide.webp` i `img/hero-tall.webp` (wieczorne ujęcie ich sali na podstawie prawdziwych zdjęć) oraz `img/lunch.webp` / `img/lunch-thumb.webp` (przykładowe zdjęcie lunchu).

## Zasady, których trzymał się projekt
- Polski tekst: po jednoliterowych słowach (w, z, i, a, o, u) jest twarda spacja `&nbsp;`, żeby nie zostawały na końcu linii.
- Brak przewijania w bok od 320 px wzwyż; zmiany mobilne są tylko w `@media (max-width:860px)`.
- Kontrast: napisy na przyciskach min. 4,5:1, nagłówek na zdjęciu hero min. 3:1.
