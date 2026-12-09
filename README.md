<p align="center"><img src="docs/logo.png" width="220" alt="Gaveta Cam"></p>

<p align="center"><img src="docs/hero.svg" width="100%" alt="gaveta-cam: a phone in a drawer sending video to a computer"></p>

<p align="center"><b>English</b> · <a href="README.pt-BR.md">Português</a></p>

# No webcam? Use the phone sitting in your drawer.

**gaveta-cam** ("gaveta" is Portuguese for drawer) turns a spare phone into a camera for your PC, right in the browser. No app to install on the phone, no account.

**Try it: https://gaveta-cam.vercel.app**

<p align="center"><img src="docs/landing-en.png" width="94%" alt="Home page: No webcam? Use the phone sitting in your drawer, with a Use it now button"></p>

<p align="center">
  <img src="docs/pc-en.png" width="68%" alt="PC page showing the phone video, with rotate, mirror and new link buttons">
  <img src="docs/phone-en.png" width="25%" alt="Phone page streaming, with rotate, mirror and switch camera buttons">
</p>
<p align="center"><sub>Real screenshots, taken with Chrome's fake test camera.</sub></p>

## Use it

1. On the PC, open https://gaveta-cam.vercel.app and click **Use it now** (or go straight to [/app](https://gaveta-cam.vercel.app/app)).
2. Scan the QR code with the phone and tap **Start camera**.
3. The video shows up on the PC. Keep the phone screen on, ideally in landscape.

### As a Windows webcam, without OBS (app, experimental)

Requires 64-bit Windows 10 or 11.

1. Download [GavetaCam-Setup.exe](https://github.com/CorreaJhow/gaveta-cam/releases/latest/download/GavetaCam-Setup.exe) and open it.
2. The app is not signed: if Windows warns you, click *More info* → *Run anyway*. Accept the administrator prompt.
3. Open **Gaveta Cam** from the desktop, scan the QR code with your phone and pick **Gaveta Cam** in your call. You can minimize the app, but do not close it.
4. In Meet, under *Settings* → *Video*, set the send resolution to high definition.

To update, run the new installer on top. To uninstall: Windows *Settings* → *Installed apps* → *Gaveta Cam*.

To build the installer from source (requires the [.NET 10 SDK](https://dotnet.microsoft.com/download) and [Inno Setup 6](https://jrsoftware.org/isinfo.php)):

```powershell
powershell -ExecutionPolicy Bypass -File app\empacotar.ps1
```

The camera uses the DirectShow filter from [UnityCapture](https://github.com/schellingb/UnityCapture) (MIT), downloaded from a pinned commit and checked by hash.

### As a webcam with OBS

1. In [OBS Studio](https://obsproject.com): *Sources* → *+* → *Browser*, paste the **OBS link** from the PC page, 1280 × 720.
2. *Start Virtual Camera*.
3. Pick **OBS Virtual Camera** in your call app. If it says the camera is in use or it is not listed, quit the browser completely and reopen it.

## What it does

- Front or back camera, rotate in 90° steps, mirror, 720p or 1080p. From the PC you can also switch camera, zoom, move the frame and adjust brightness and contrast. These apply to the OBS link and the virtual camera too, and survive reloads.
- Reconnects on its own after drops and page reloads.
- Keeps the phone screen on where the browser supports Wake Lock, and warns where it does not.
- Hides the QR code and links once video arrives, so they do not leak in a screen share.
- **Generate new link** invalidates the previous one.
- Interface in English and Portuguese, light and dark (follows the system, with a toggle).

## How it works

```
phone (owns the random ID) ──WebRTC video──▶ PC page
          │                └──WebRTC video──▶ OBS browser source
          └── pairing only: public PeerJS broker
```

A static site with no backend of its own. Each viewer gets its own video call, so every extra viewer costs the phone more upload.

## Privacy and security

- **Anyone with the link (QR, camera link or OBS link) can watch your camera** while the phone page is open, and can also adjust the picture, switch the camera and revoke it. There is no password.
- **Never tap "Start camera" on a link someone else sent you.** The camera only starts after that tap; reloading the tab reconnects, opening the link again asks again.
- The pairing ID is 128 random bits, stored in the PC browser and passed in the URL fragment (`#`), which is not sent to the web server.
- **Pairing goes through the public [PeerJS](https://peerjs.com) broker**, a third party. It sees the ID, IP addresses and connection metadata. Its operator could in theory use the ID to connect to your camera.
- **The other end can see your IP address**, as usual with WebRTC.
- Video is encrypted (DTLS-SRTP) and the site does not record it. The host (Vercel) logs requests like any website.
- When you replace a link, the connected phone is told to turn the old one off. If it was not connected at that moment, close the old page on it.

- The home page and the PC screen (`/app`) count visits anonymously with Vercel Web Analytics (no cookies). The camera and OBS screens do not load it, and URLs are sent without query or fragment, so the pairing ID is not included.

## Limitations

- Audio is optional and off by default: turn the microphone on with the button on the phone. The PC page plays it on the output you pick, and the OBS link includes it. For Meet or Zoom to hear it you need a virtual audio cable installed separately (VB-CABLE, for example). Internet is required, even on the same network.
- Keep both devices on the same network. PeerJS 1.5 ships with Google's STUN server and PeerJS TURN relays configured (a relayed stream would stay encrypted), but the TURN hostnames did not resolve when checked on 2026-12-08, so across different or restrictive networks it may not connect.
- The phone page must stay open, in the foreground, with the screen on.
- Without OBS, the system webcam exists on Windows only (app above), without a virtual microphone. Background blur is also app-only, off by default and processed entirely on the PC (MediaPipe, Apache 2.0).

**What has been tested**

- On real hardware: iPhone 16 with OBS and Google Meet in Chrome on the PC.
- Windows app: automated test with a fake phone, reading "Gaveta Cam" in Chrome (video, rotate, mirror, minimized app); the camera also shows up in Opera GX. On real hardware: iPhone X with Meet in Opera GX. Zoom not yet.
- Not tested yet: Android phones.
- In Opera GX, a "camera in use" message showed up before the browser was restarted. Restarting is not confirmed as the fix yet.
- The automated end-to-end test runs in desktop Chrome with a fake camera (pairing, both viewers, reconnection, rotate/mirror, link replacement); against a published site it also checks the security headers. It does not cover real phones.

## Roadmap

- **Windows app:** validate in Zoom ([spec](specs/2026-12-08-v2/SPEC.md), in Portuguese).
- Tests on Android.

## Contributing

gaveta-cam is open source (MIT) and contributions are welcome: reports from your phone, ideas and pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [GitHub repository](https://github.com/CorreaJhow/gaveta-cam).

## Development

Requires Node 22.12+.

```bash
npm install
npm run dev     # HTTPS on your local network, https://localhost:5183
npm run build   # static site in dist/
npm test        # end-to-end; needs internet and Chrome (or BROWSER=msedge)
```

`SITE=https://your-deploy npm test` runs the test against a published site.

Local testing with a phone: both on the same network, accept the self-signed certificate warning on each device. The OBS link in development is `http://127.0.0.1:5184/...` (same PC only), because the OBS browser rejects self-signed certificates. If the QR code has the wrong IP, set `LAN_IP=192.168.x.x`. If the phone cannot open the page, allow Node.js in the firewall.

```
src/          site: home page, PC page, phone page, viewer, texts
test/         end-to-end test
specs/        scope and acceptance criteria
docs/         README images
vercel.json   security headers and the /app route
```

Stack: Vite, Tailwind CSS, PeerJS, qrcode-generator.

## License

[MIT](LICENSE) © Jhonatas Correa
