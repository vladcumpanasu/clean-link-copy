# LinkRinse (fost Clean Link Copy): ghid de instalare, testare și publicare

Extensia scoate codurile de urmărire din linkuri (utm_..., fbclid, gclid, si de la YouTube/Spotify, redirecționările Google și Facebook, linkurile lungi de Amazon) și copiază linkul curat.

Totul rulează local în browser. Extensia nu face nicio cerere pe internet și nu cere permisiuni care să afișeze avertismente la instalare.

## Ce face

- **Butonul extensiei:** arată linkul curat al paginii deschise. Butonul „Copiază linkul curat” îl copiază.
- **Câmpul de jos:** lipești orice link și vezi imediat varianta curată.
- **Click dreapta pe un link → „Copiază linkul curat”:** copiază varianta curată a acelui link.
- **Click dreapta pe pagină → „Copiază linkul curat al paginii”.**
- **Scurtătura Alt+Shift+C:** copiază linkul curat al paginii.
- După copiere, pe iconiță apare ✓ (a mers) sau × (nu se poate pe pagina respectivă, de exemplu pe `chrome://` sau în Chrome Web Store).

Interfața e în română dacă Chrome e în română și în engleză în rest.

## Pasul 1. Instalează-o la tine (gratuit, 2 minute)

1. Dezarhivează `linkrinse-1.0.1.zip` într-un folder, de exemplu `Documente/clean-link-copy`.
2. În Chrome, deschide `chrome://extensions`.
3. Activează **Developer mode** (comutatorul din dreapta sus).
4. Apasă **Load unpacked** și alege folderul de la pasul 1, cel în care se află `manifest.json`.
5. Fixează extensia în bară: iconița de puzzle → pinul de lângă „LinkRinse”.

## Pasul 2. Testează-o (10 minute)

Bifează fiecare punct:

- [ ] Deschide `https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=test123`, apasă iconița și verifică să apară linkul fără `si=`.
- [ ] Apasă „Copiază linkul curat” și lipește în Notepad.
- [ ] Pe orice site de știri, dă click dreapta pe un link → „Copiază linkul curat” → lipește. Pe iconiță trebuie să apară ✓.
- [ ] Apasă Alt+Shift+C pe o pagină obișnuită și lipește.
- [ ] Deschide `chrome://extensions`, dă click dreapta → „Copiază linkul curat al paginii”. Trebuie să apară × (acolo Chrome nu permite, e normal).
- [ ] Lipește în câmpul de jos un link de Amazon lung și verifică să rămână forma scurtă `amazon.xx/dp/COD`.

Dacă ceva nu merge, în `chrome://extensions` apasă **Errors** sub extensie, copiază textul și trimite-mi-l.

## Pasul 3. Publică-o în Chrome Web Store

**Ce îți trebuie:** un cont Google (ideal unul nou, doar pentru asta) și taxa unică de înregistrare ca dezvoltator.

1. Intră pe `https://chrome.google.com/webstore/devconsole`, acceptă termenii și plătește taxa.
2. La **Account**, completează datele. La întrebarea despre statutul de comerciant (trader, cerință UE), alege **non-trader** cât timp extensia e gratuită și nu câștigi bani din ea.
3. **New item** → încarcă `linkrinse-1.0.1.zip` așa cum e, fără să-l dezarhivezi.
4. Completează fișa cu textele din secțiunile de mai jos.
5. Pentru capturi de ecran (minimum una, 1280×800), fă un screenshot cu fereastra extensiei deschisă peste o pagină.
6. **Privacy policy:** textul trebuie să fie la un link public. Cel mai simplu: creezi un repo public pe GitHub cu codul extensiei și pui textul în `PRIVACY.md`. Linkul către fișier e linkul politicii. Codul public e și argumentul tău de încredere.
7. Trimite la verificare. De obicei durează de la câteva zile la câteva săptămâni.

### Text pentru fișa din magazin (în engleză)

**Name:** LinkRinse – Copy Clean Links Without Tracking (din manifest, se completează singur)

**Summary (max 132 caractere):** Copy links without tracking junk (utm, fbclid, gclid, si). One click, works offline, collects zero data.

**Description:**

```
Links you copy are full of tracking junk: utm_source, fbclid, gclid, YouTube's si=, Google and Facebook redirect wrappers, 300-character Amazon links.

LinkRinse removes it and copies a short, clean link.

• Click the toolbar icon to see and copy the clean link of the current page
• Right-click any link → "Copy clean link"
• Press Alt+Shift+C to copy the clean link of the page you're on
• Paste any link into the popup to clean it
• Unwraps Google, Facebook, Instagram, YouTube and LinkedIn redirect links
• Shortens Amazon product links to amazon.xx/dp/ID

Privacy first:
• Runs 100% on your device. No servers, no analytics, no network requests at all
• No "read and change all your data" permission — the extension only touches a page when you click it or press the shortcut
• Open source: read every line of code on GitHub
```

**Category:** Tools (Productivity) · **Language:** English (și Romanian, opțional)

### Justificarea permisiunilor (formularul Privacy practices)

- **Single purpose:** Removes tracking parameters from links and copies the clean link to the clipboard.
- **activeTab:** Used to read the URL of the current tab only when the user opens the popup, uses the context menu or presses the shortcut.
- **scripting:** Used to write the cleaned link to the clipboard in the current tab after an explicit user action (context menu or keyboard shortcut).
- **contextMenus:** Adds the "Copy clean link" item to the right-click menu.
- **storage:** Stores one number locally: how many tracking parameters were removed, shown in the popup.
- **Remote code:** No, the extension does not use remote code.
- **Data usage:** Bifează că nu colectezi niciun tip de date și cele trei declarații obligatorii.

### Politica de confidențialitate (pune textul în `PRIVACY.md` pe GitHub)

```
# Privacy Policy — LinkRinse

LinkRinse does not collect, store, transmit or sell any personal data.

All link cleaning happens locally in your browser. The extension makes no network requests.
The only thing it stores is a single number on your device (how many tracking parameters it has removed),
kept in Chrome's local extension storage and never sent anywhere.

The extension reads the address of the current tab only when you click its icon, use its right-click
menu or press its keyboard shortcut, and only to produce the cleaned link.

Contact: [adresa ta de e-mail]
Last updated: [data]
```

## Cum modifici lista de coduri eliminate

Totul e în `clean.js`, în listele de la început:

- `TRACKING_PARAMS`: parametri eliminați pe orice site.
- `SITE_PARAMS`: parametri eliminați doar pe un anumit site.
- `TRACKING_PREFIXES`: prefixe precum `utm_`.

Dacă vrei un site nou, spune-mi un exemplu de link și ți-l adaug. La fiecare versiune nouă crești `version` din `manifest.json` (de exemplu 1.0.1), refaci arhiva și o încarci în consola de dezvoltator.
