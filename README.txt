Matrero Sailing Team – static website
=====================================
Open index.html in a browser, or upload the whole folder to any web host
(Netlify, GitHub Pages, cPanel, S3, etc.). No build step or server code needed.

Pages
  index.html      Home (Matrero -> Encounter)
  matrero.html    Matrero: gallery, regatta results, history
  encounter.html  Placeholder (coming soon)
  contact.html    Placeholder (coming soon)

Languages: EN/ES toggle in the header (remembered in the browser).
Images: /images. Texts for Matrero (results, history, gallery captions) live in js/matrero.js.
Fonts load from Google Fonts (internet connection needed for the exact typefaces).

Content (editable data)
  data/gallery.json   Gallery photos (image, captions EN/ES, album, optional width/height)
  data/results.json   Regatta results (results) and South American wins (honours)
  data/history.json   Timeline: eras and their years
  data/press.json     Press articles
  data/regattas.json  Regatta calendar + countdown (dates, location, notice of race, results)
Text fields ending in _en / _es are shown per language; if _es is empty, _en is used.
