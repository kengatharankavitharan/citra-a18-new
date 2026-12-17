# Citra & Co. — Uki A18 (New Clean Folder Edition)

A complete independent three-page website. You do NOT need to copy files into your old project.

## Run on Ubuntu

1. Extract this ZIP **into a fresh empty folder** on Desktop, for example `~/Desktop/citra-a18-new`.
2. Open Terminal in the new folder and run `python3 -m http.server 5501` or right-click `index.html` → **Open with Live Server** in VS Code.
3. Visit `http://localhost:5501/index.html`. Check Shop and Studio from navigation.

For CLI extraction:

```bash
mkdir -p ~/Desktop/citra-a18-new
unzip ~/Downloads/citra-a18-NO-BLANK-new.zip -d ~/Desktop/citra-a18-new
cd ~/Desktop/citra-a18-new
python3 -m http.server 5501
```

Do not copy old CSS into this folder. This package removes the scroll-hidden HTML classes that caused the sections after Small Rituals to disappear in certain browser states. The CSS includes an explicit always-visible fallback for those four sections.

## Structure
- Home: `index.html`, `js/home.js`
- Shop: `shop.html`, `js/shop.js`
- Studio: `studio.html`, `js/studio.js`
- Shared bag/navigation/storage: `js/shared.js`
- Styles: `css/style.css`
- Illustrations: `images/`

The checkout/booking are browser-local demonstrations; no real purchase or reservation is transmitted.
