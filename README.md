# Traditional Sri Lankan Oil Lamp (Pahana) - Digital Lighting Ceremony

A real-time dual-screen web application designed for a digital traditional Sri Lankan oil lamp (*Pahana*) lighting ceremony at year-end parties, formal inaugurations, and celebrations.

Built with **HTML5**, **Tailwind CSS**, **Vanilla JavaScript**, and **Firebase Realtime Database**.

---

## 🪔 System Architecture & Overview

The system runs across two connected screens:

1. **`tablet.html` (The Guest Trigger)**
   - Placed on an Android tablet or iPad at the ceremonial podium.
   - Elegant dark ceremonial theme with a large, glowing fingerprint scanner icon.
   - **Interaction**: Requires a steady 2-second hold to ignite.
   - **Visuals**: Animated scanning laser line, golden circular progress ring, smooth color transition from white to sacred gold.
   - **Feedback**: Success state (green/gold flash, checkmark, synthesized ceremonial chime, and haptic vibration).
   - **Database**: Automatically increments `litWicks` in Firebase Realtime Database.
   - **Hidden Reset**: Click the top emblem 5 times in quick succession (or use the discrete admin PIN button) to reset wicks to 0 for rehearsals or the next event.

2. **`display.html` (The Main Ceremonial Screen)**
   - Displayed via laptop on a large projector, LED wall, or TV screen.
   - **Background**: the company brand gradient (`brand-background.css`) with year-end party decor (see below).
   - **Centerpiece**: a real-time 3D brass oil lamp (`models/brass-oil-lamp.glb`) with 4 dishes and 32 wick spouts. Guests light 20 wicks (bottom dish 8, second dish 8, every other wick on the third dish 4); when the 20th is lit the remaining 12 cascade alight up to the crown dish. Brass reflects a procedural studio environment; flames are animated shaders with halos. If the model file is missing or fails to load, a procedural two-tier lamp (10 + 10 wicks) is built instead.
   - **3D model credit (required, CC BY 4.0)**: "Traditional Indian Brass Oil Lamp" by Akhil JM — https://sketchfab.com/3d-models/traditional-indian-brass-oil-lamp-81858880d8fa4ae5a0b491963b685190 — modified (simplified from ~1.5M to 90k triangles, texture resized to 2048² JPEG with gltf-transform). The credit is shown on `index.html`; keep it if you move or rename files.
   - **No-WebGL fallback**: if the browser cannot run WebGL, `pahana-3d.png` is shown with CSS-animated flames.
   - **Ambient Room Illumination**: Dynamically expands a warm golden radial gradient behind the lamp from 0 to 20 wicks, realistically lighting up the entire hall as each guest ignites a wick.
   - **Grand Finale**: Auspicious celebration state with triumphant harmonic chord, fireworks and the 12-wick cascade when the final 20th wick is lit.

   - **Text-free presentation**: both `display.html` and `tablet.html` show no titles or captions; progress is shown only by the 20 wick dots.
   - **Year-end party decor** (`ceremony-decor.js` + `ceremony-decor.css`, shared by both screens): twinkling string lights with hanging gold stars and mirror balls, sweeping stage beams, bokeh, a marquee bulb ring around the scanner (tablet), and falling confetti, all in the brand colours. Each wick triggers a ripple + confetti pop (plus a drum beat on the display); the 20th wick triggers confetti cannons, fireworks, a drum roll and a conch call.
   - **Brand background**: `brand-background.css` (company website gradient) is used by all pages.

3. **`index.html` (Ceremonial Portal)**
   - A launcher dashboard providing direct one-click access to both screens, live connection status, and event technician cheat sheets.

---

## 🚀 Instant Quick Start (Local Offline Testing)

**You don't even need Firebase to test right now!**
Both pages include built-in `BroadcastChannel` and `localStorage` synchronization:

1. Open `display.html` in one browser window.
2. Open `tablet.html` in another browser window side-by-side.
3. Press and hold the fingerprint on `tablet.html` for 2 seconds.
4. Watch the flame ignite and the room glow in real-time on `display.html`!

---

## 🔥 Firebase Setup (For Multi-Device / Tablet + Laptop Sync)

To connect an Android tablet and a display laptop over Wi-Fi / Internet:

### Step 1: Create a Free Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add Project** and give it a name (e.g. `pahana-ceremony`).
3. In the project dashboard, click the **Web icon (`</>`)** to register a web app.
4. Copy the `firebaseConfig` object shown on the screen.

### Step 2: Create the Realtime Database
1. In the left menu of Firebase Console, click **Build** > **Realtime Database**.
2. Click **Create Database**, select a region close to you (e.g., `Singapore` or `Belgium`), and start in **Test mode** (or paste the rules below).
3. Go to the **Rules** tab and set the rules so the tablet and display can read and write:

```json
{
  "rules": {
    "lampState": {
      ".read": true,
      ".write": true
    }
  }
}
```
4. Click **Publish**.

### Step 3: Paste Your Config in `firebase-config.js`
Open `firebase-config.js` in this folder and replace the placeholders:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "pahana-ceremony.firebaseapp.com",
  databaseURL: "https://pahana-ceremony-default-rtdb.firebaseio.com",
  projectId: "pahana-ceremony",
  storageBucket: "pahana-ceremony.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef..."
};
```

That's it! Both `tablet.html` and `display.html` automatically load this configuration.

---

## 🎹 Event Technician Keyboard Shortcuts (on `display.html`)

For live rehearsals and AV technicians controlling the projector screen:

| Key | Action |
|---|---|
| <kbd>Space</kbd> | Light next wick |
| <kbd>1</kbd> - <kbd>5</kbd> | Jump directly to wick count (1 to 5) |
| <kbd>0</kbd> or <kbd>R</kbd> | Reset all wicks to 0 |
| <kbd>T</kbd> | Show / hide the technician test-wick bar (hidden by default) |
| <kbd>F</kbd> | Toggle Fullscreen mode |
| <kbd>H</kbd> or <kbd>I</kbd> | Toggle UI overlays (hides counters for 100% clean ceremonial presentation) |

---

## 🎨 Swapping with Your Own Custom PNGs (Optional)

If you prefer to use your own custom graphic or photograph of a brass oil lamp instead of the included vector artwork:

1. Place your PNG file in the project folder (e.g., `pahana.png`).
2. Open `display.html`.
3. Locate the `<svg id="pahana-svg">` section inside `#lamp-stage` (around line 240).
4. Replace the `<svg>` with:
   ```html
   <img id="pahana-img" src="pahana.png" alt="Pahana" class="w-full h-full object-contain pointer-events-none drop-shadow-2xl" />
   ```
5. If necessary, adjust the `top` and `left` CSS percentages of the 5 flame divs (`#flame-wick-1` through `#flame-wick-5`) to match the exact spout positions on your image.

---

## 📱 Tablet Setup Tips (Android / iPad)
- Use Google Chrome or Safari on the tablet.
- Open `tablet.html`.
- Tap the **Fullscreen** button in the footer, or select **"Add to Home Screen"** in the browser menu to run it as a standalone kiosk app without browser address bars.
- Disable screen auto-lock / sleep in the tablet's Android/iOS system settings for the duration of the ceremony.
