# صدقة جارية — شحتة الطنانى · Sadaqah Jariyah for Shehta El-Tanani

A bilingual (Arabic / English) ongoing-charity memorial website. Visitors recite
Al-Fatiha, make tasbih, seek forgiveness, send blessings on the Prophet ﷺ, and
track Qur'an completions — all dedicated to the soul of the late Shehta El-Tanani.

> رحمه الله وأسكنه فسيح جناته.

## What's inside

| File | Purpose |
|------|---------|
| `index.html` | Page structure and Arabic content |
| `styles.css` | Calm emerald-and-gold reverent theme (RTL + LTR aware) |
| `app.js` | Counters, language switch, tasbih, khatma tracker, Qur'an reader, guestbook, sharing |
| `assets/` | Put a photo here (e.g. `portrait.jpg`) |

No build step, no dependencies. Just static files.

## Preview locally

Double-click `index.html`, **or** serve it (recommended, so fonts/clipboard work):

```bash
# from inside the project folder
python -m http.server 8000
# then open http://localhost:8000
```

## Publish free on GitHub Pages

1. Create a new repository on GitHub (e.g. `shehta-eltanani`).
2. Upload these files (or push with git):
   ```bash
   git init
   git add .
   git commit -m "Sadaqah Jariyah site for Shehta El-Tanani"
   git branch -M main
   git remote add origin https://github.com/<your-username>/shehta-eltanani.git
   git push -u origin main
   ```
3. On GitHub → **Settings → Pages** → Source: `Deploy from a branch` →
   Branch: `main` / folder: `/ (root)` → **Save**.
4. Your site goes live at `https://<your-username>.github.io/shehta-eltanani/`.

## Make it yours

- **Add his photo:** drop a photo in `assets/` and, in `index.html`, replace the
  `.about-portrait` block with `<img src="assets/portrait.jpg" alt="Shehta El-Tanani">`.
- **Write about him:** edit the `about.body` text in `app.js` (both `ar` and `en`).
- **Dates:** add birth/passing dates under the name in the hero in `index.html`.
- **More duas / dhikr:** add entries to the `DUAS` and `TASBIH` arrays in `app.js`.

## Counters: global shared totals

Counters are **global and shared across all visitors**. When anyone recites
Al-Fatiha, makes tasbih, etc., the worldwide total goes up for everyone — e.g.
"48,210 Al-Fatiha recited for him by everyone." Taps show **instantly** (optimistic
UI) and sync to the shared total in the background.

This is controlled by `CONFIG` at the top of `app.js`:

```js
var CONFIG = {
  shared: true,                          // false = private per-device counts
  namespace: "shehta-eltanani-sadaqa",   // the global bucket for this site
  api: "https://api.counterapi.dev/v1"   // free shared-counter backend
};
```

- Set `shared: false` to go back to private per-device counts (no network).
- The shared backend is [counterapi.dev](https://counterapi.dev) — free, no signup,
  CORS-enabled, atomic server-side increments.

### Want a more permanent database later?

counterapi.dev is convenient and free, but it's a third-party service. For a
memorial meant to last, you may later prefer your **own** database (Firebase,
Supabase, Cloudflare Worker + KV). Everything goes through one place — the `Store`
object in `app.js`. Swap the bodies of `remoteGet()` and `remoteInc()` for calls
to your backend; nothing else changes. (The guestbook can move to the same backend
to become a shared wall of du'as.)

### Qur'an reader (Ya-Sin / Al-Mulk)

Embedded live from **quran.com** (accurate text + audio recitation). It is
lazy-loaded — the iframe only loads after the visitor taps "Open the Mushaf" —
and there's an "Open on quran.com" link as a fallback. No Qur'an text is stored
in this repo, so there is no risk of transcription error.

### Guestbook (visitors' du'as)

Visitors can leave a prayer for the deceased. Like the counters, entries are
saved **privately on the visitor's device** today (`localStorage`), through a
single `GuestbookStore` object in `app.js`. To collect everyone's du'as in one
shared list later, replace `GuestbookStore.list()` and `.add()` with calls to a
backend (a free Cloudflare Worker, Supabase table, Firebase, or even a Google
Sheet via Apps Script) — the form and rendering stay exactly the same.

---

اللهم اجعل هذا العمل صدقةً جاريةً في ميزان حسناته، وتقبّله بقبولٍ حسن.
