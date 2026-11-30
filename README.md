# Digital Lantern Lighting Ceremony — Variosystems Year-End Party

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

2. **`display.html` (The Main Ceremonial Screen) — Christmas forest edition** (branch `feat/christmas-forest`)
   - Displayed via laptop on a large projector, LED wall, or TV screen. Text-free; progress is shown by 20 dots.
   - **Scene**: a real photo of a snowy forest path (`assets/forest-path.jpg`, cropped from Poly Haven "Snowy Forest Path 01", CC0) projected on a sphere from the spot it was shot and graded from day to moonlit night in a shader. The photo's ground is an invisible plane, so the 20 lanterns (`models/kerosene-lantern.glb`) stand on the real path, alternating sides, near to far.
   - **Lighting a lantern**: a pulse of light runs along glowing PCB-style circuit traces "under the snow" to the next lantern, which then ignites: animated flame, glowing glass, a warm pool of light on the real snow, warm-tinted snowflakes nearby. Each lantern plays the next note of *Jingle Bells* (public domain) as a bell with sleigh bells.
   - **Finale (20th lantern)**: the traces switch to the Variosystems brand colours, the Variosystems logo (`assets/variosystems-logo.webp`) is drawn in light above the path by a sweeping "solder" line, the snow sparkles and the camera pushes in; the melody finishes with a chord.
   - **Rendering**: three.js r128, ACES tone mapping, Unreal bloom + gamma pass, 4,500-flake GPU snowfall, 6 pooled point lights assigned to the nearest lit lanterns. The camera only rotates (a photo has no parallax).
   - **No-WebGL fallback**: the night-graded photo is shown on its own.
   - **Credits** (shown on `index.html`): "Kerosene Lantern" by Siarožka — https://sketchfab.com/3d-models/db09a6bddee14139a51f53da91951450 — CC BY 4.0, modified (textures resized to 1024² WebP with gltf-transform; credit required). Forest photo by Poly Haven, CC0.
   - **Tablet** matches: same forest photo blurred behind the pad, falling snow (`ceremony-decor.js` snow mode), warm bulb ring, snowflake emblem.
   - The 3D brass lamp / party edition lives on branch `feat/year-end-party-redesign`.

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
| <kbd>Space</kbd> / <kbd>→</kbd> / <kbd>↑</kbd> | Light the next lantern |
| <kbd>←</kbd> / <kbd>↓</kbd> | Go back one lantern |
| <kbd>R</kbd> | Reset all lanterns to 0 |
| <kbd>T</kbd> | Show / hide the technician test bar (hidden by default) |
| <kbd>F</kbd> | Toggle Fullscreen mode |
| <kbd>H</kbd> or <kbd>I</kbd> | Toggle UI overlays (hides counters for 100% clean ceremonial presentation) |

---

## 🎨 Changing the Scene

- **Background photo**: replace `assets/forest-path.jpg`. It must be an equirectangular crop; update `CROP_LON` / `CROP_LAT` in `display.html` to the longitude/latitude band it covers, and `CAM_H`, `PATH_X`, `PATH_HALF` so the lanterns sit on the new path.
- **Lantern model**: replace `models/kerosene-lantern.glb` (glTF binary). The flame is placed on the mesh whose name contains `Wick`; glass is the mesh whose name contains `Glass`. Update the credit on `index.html`.
- **Logo**: replace `assets/variosystems-logo.webp`; only its alpha channel is used, so any colour works.

---

## 📱 Tablet Setup Tips (Android / iPad)
- Use Google Chrome or Safari on the tablet.
- Open `tablet.html`.
- Tap the **Fullscreen** button in the footer, or select **"Add to Home Screen"** in the browser menu to run it as a standalone kiosk app without browser address bars.
- Disable screen auto-lock / sleep in the tablet's Android/iOS system settings for the duration of the ceremony.
