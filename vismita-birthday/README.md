# 🎂 Happy Birthday, Vismita

An interactive birthday website — blow out candles, open a sealed letter, flip through memory cards, browse a photo gallery, and send wishes across a night sky.

## 📁 Folder structure

```
vismita-birthday/
├── index.html      → the page structure
├── style.css       → all styling and animations
├── script.js       → all interactivity
├── photos/         → put your photos in here (see below)
└── README.md       → this file
```

## 📸 How to add photos

The gallery has **6 photo slots**, already wired up. All you have to do is drop image files into the `photos` folder with these **exact names**:

| Slot | Exact filename    | Caption shown             |
|------|--------------------|----------------------------|
| 1    | `photo1.jpg`        | Birthday girl, always     |
| 2    | `photo2.jpg`        | The squad, complete       |
| 3    | `photo3.jpg`        | That one unforgettable trip |
| 4    | `photo4.jpg`        | Laughing about nothing    |
| 5    | `photo5.jpg`        | Just being effortlessly you |
| 6    | `photo6.jpg`        | This one's a favorite     |

**That's it — no code editing needed.** Once a correctly-named file is in `/photos`, it appears in the gallery automatically. Any slot left empty just keeps showing its placeholder icon, so you can add photos gradually.

Notes:
- Files must be `.jpg` — if your photo is `.png` or `.jpeg`, either rename it to end in `.jpg`, or open `index.html`, search for the slot number (e.g. `photo3.jpg`), and change the extension in that one line.
- Square-ish photos (close to 1:1) look best — the frame crops to a square automatically.
- Want different captions? Edit the `alt="..."` text and the matching `data-caption="..."` a few lines above it for that slot, in `index.html`.

## 🚀 Push this to GitHub

1. Create a new repository on GitHub (e.g. `vismita-birthday`), don't initialize it with a README (you already have one).
2. In a terminal, `cd` into this folder, then run:
   ```
   git init
   git add .
   git commit -m "Happy birthday website for Vismita"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/vismita-birthday.git
   git push -u origin main
   ```
3. To publish it as a live website for free: go to your repo on GitHub → **Settings → Pages** → under "Build and deployment", set **Source** to "Deploy from a branch", branch `main`, folder `/ (root)` → **Save**.
4. GitHub gives you a live link a minute later, usually:
   ```
   https://YOUR_USERNAME.github.io/vismita-birthday/
   ```
   Send that link to Vismita.

## 🖥️ Preview it locally first

Just double-click `index.html` — it opens directly in your browser, no server needed.
