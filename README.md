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

2. **`display.html` (The Main Ceremonial Screen) — Christmas edition** (branch `feat/christmas-forest`)
   - Displayed via laptop on a large projector, LED wall, or TV screen. Text-free; progress is shown by 20 dots.
   - **Two scenes** (presets in `SCENES` in `display.html`):
     - **Office** (default, `display.html`): the snowy night photo of the Variosystems office (`assets/vario-bg.jpg`), darkened in the shader so the lights stand out. The virtual camera matches the photo (level, ~84° horizontal, ~3.7 m high; `OFFICE_CAM`), so the car park is an invisible ground plane.
       - **Circuit board to the tree**: a PCB-style "bus" line runs diagonally from the bottom right of the car park to the LED tree (`busA`, `busEnd: 'tree'`). The whole board is etched faintly in copper before anything is lit. The 20 lanterns are spread evenly on screen within 6.5 m of the line and inside the photo's safe middle (`S.groundArea`: u 0.2–0.8), so none is cropped on 16:9, 16:10 or 4:3 screens, even with the finale zoom (seeded, `officeLayout()`); they stay clear of the line, the tree, the presents and the deer, and are lit in order along the line, toward the tree. Each lantern has its own tap on the bus (`TAPS`, at least `TAP_GAP` apart on each side), so its branch leaves at a right angle, turns 45° and runs into a via beside the lantern; branches never merge. Three IC chips sit beside the bus (`S.chips`: fraction of its length, side), soldered to it by their pins; lanterns and taps keep clear of them and they light as the line reaches them. On the 20th lantern the pulse runs on into the tree before the finale.
       - **Deer**: a doe (left of the tree) and a stag stand in one spot each on the car park (`S.deer`: model, `pos`, `yaw`), grazing head-down (the head-down part of the eating clip, looped ping-pong); when all 20 lanterns are lit they lift their heads (the rest of that clip) and settle into a breathing idle. Each casts a soft shadow on the snow in the background shader, and the layout keeps lanterns clear of them on the ground and on screen. Models: `models/deer-doe.glb` and `models/deer-stag.glb` (WildMesh 3D "Realistic Animated Doe/Elk 3D Model", CC BY 4.0; reduced with gltf-transform to the `WalkSlow`, `Stand_Eating_01` and `Stand_Breathing_01` clips, converted to metal/rough, textures to WebP). Scale is set per model because skinned bounding boxes are unreliable; `stripRootMotion()` removes the clips' body drift so the deer stay in place. A missing model file is skipped.
       - **Logo on the wall**: the wordmark is painted onto the red wall in the photo's perspective with a homography (`S.logoQuad`: the wall's horizontals meet at a vanishing point to the left).
       - The LED tree stands at the corner where the left building meets the red wall, with the presents around its base. Bloom is kept tight (`bloomRadius`) so the bright logo does not haze the sky.
     - **Forest** (`display.html?scene=forest`): a real CC0 photo of a snowy forest path (`assets/forest-path.jpg`, cropped from Poly Haven "Snowy Forest Path 01") projected from an equirectangular panorama and graded from day to moonlit night in a shader. Lanterns are scattered off the road on both sides (`forestLayout()`); those out on the photo's snow banks are lifted by an estimated bank profile (`bankHeight()`), and the shader uses where their bases land on the ground plane (`onPlane()`) so light pools and traces line up. At the finale the camera tilts up and the logo is written across the sky.
   - All layouts are seeded, so they are identical on every load (rehearsal = event). Lanterns are lit nearest-first.
   - **Lighting a lantern**: in the forest, a pulse of light runs along glowing PCB-style circuit traces (a "bus" line plus a branch to every lantern) to the next lantern (in the office it is a whole circuit board ending at the tree). The lantern then ignites: animated flame, glowing glass, a warm pool of light on the snow, warm-tinted snowflakes nearby and a burst of rising sparks. Each lantern plays the next note of *Jingle Bells* (public domain) as a bell with sleigh bells. (`SHOW_TRACES` turns the traces off.)
   - **3D decor**: an LED spiral Christmas tree with a gold star that fills bottom-up with ceremony progress; brand-coloured gift boxes with gold ribbons and snow dusting. The tree casts light on the snow. The camera turns slightly toward each lantern as it ignites.
   - **Finale (20th lantern)**: the traces and the tree chase in the Variosystems brand colours, the star blazes, and the Variosystems logo (`assets/variosystems-logo.webp`) is revealed by a sweeping "solder" line; the melody finishes with a chord.
   - **Rendering**: three.js r128, ACES tone mapping, Unreal bloom + gamma pass, 4,500-flake GPU snowfall, instanced LEDs (960 on the tree), 6 pooled point lights assigned to the nearest lit lanterns, per-scene lighting. The camera only rotates slightly (a photo has no parallax).
   - **No-WebGL fallback**: the scene's photo is shown on its own.
   - **Credits** (shown on `index.html`): "Kerosene Lantern" by Siarožka — https://sketchfab.com/3d-models/db09a6bddee14139a51f53da91951450 — CC BY 4.0, modified (textures resized to 1024² WebP with gltf-transform; credit required). Forest photo by Poly Haven, CC0. Deer: "Realistic Animated Doe 3D Model" (https://sketchfab.com/3d-models/b6172618aa304473a4cf7b9246c0a218) and "Realistic Animated Elk 3D Model" (https://sketchfab.com/3d-models/787834f9caa2474d9f1814b807c072d7) by WildMesh 3D — CC BY 4.0, modified (credit required).
   - **Tablet** matches: the office photo blurred behind the pad, falling snow (`ceremony-decor.js` snow mode), warm bulb ring, snowflake emblem.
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
