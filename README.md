<p align="center"><img src="docs/logo.png" width="220" alt="Gaveta Cam"></p>

<p align="center"><img src="docs/hero.svg" width="100%" alt="gaveta-cam: a phone in a drawer sending video to a computer"></p>

<p align="center"><b>English</b> · <a href="README.pt-BR.md">Português</a></p>

<p align="center"><a href="https://github.com/CorreaJhow/gaveta-cam/releases/latest/download/GavetaCam-Setup.exe"><b>Download for Windows</b></a> · <a href="https://gaveta-cam.vercel.app">Open the site</a> · <a href="#how-to-help">How to help</a></p>

# No webcam? Use the phone sitting in your drawer.

**gaveta-cam** ("gaveta" is Portuguese for drawer) turns a spare phone into a camera for your PC, right in the browser. No app to install on the phone, no account. On Windows, a small app also exposes it as the **Gaveta Cam** webcam for Meet and other calls, without OBS.

**Try it: https://gaveta-cam.vercel.app**

<p align="center"><img src="docs/landing-en.png" width="94%" alt="Home page: No webcam? Use the phone sitting in your drawer, with a Use it now button"></p>

<p align="center">
  <img src="docs/pc-en.png" width="68%" alt="PC page showing the phone video, with switch camera, rotate, mirror, quality and picture adjustment controls">
  <img src="docs/phone-en.png" width="25%" alt="Phone page streaming, with rotate, mirror, microphone and switch camera buttons">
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

To build the installer from source (run `npm ci` first; requires the [.NET 10 SDK](https://dotnet.microsoft.com/download) and [Inno Setup 6](https://jrsoftware.org/isinfo.php)):

```powershell
powershell -ExecutionPolicy Bypass -File app\empacotar.ps1
```

The camera uses the DirectShow filter from [UnityCapture](https://github.com/schellingb/UnityCapture) (MIT), downloaded from a pinned commit and checked by hash.

### As a webcam with OBS

1. In [OBS Studio](https://obsproject.com): *Sources* → *+* → *Browser*, paste the **OBS link** from the PC page, 1280 × 720.
2. *Start Virtual Camera*.
3. Pick **OBS Virtual Camera** in your call app. If it says the camera is in use or it is not listed, quit the browser completely and reopen it.

## What it does

**In the browser and in OBS**

- **720p or 1080p**, with the resolution and frame rate shown on the PC.
- **Control it from the PC:** switch front/back camera, rotate, mirror, zoom, move the frame, brightness and contrast. The choices apply to every viewer and survive reloads.
- **Optional microphone**, off by default and turned on only from the phone. Pick the output on the PC.
- **Pause** from the PC or the phone: black picture and muted microphone, without dropping the connection.
- **Dark screen** on the phone: keeps streaming with a black screen.
- Reconnects on its own after drops and page reloads.
- Keeps the phone screen on where the browser supports Wake Lock, and warns where it does not.
- Hides the QR code and links once video arrives, so they do not leak in a screen share. **Generate new link** invalidates the previous one.
- Interface in English and Portuguese, light and dark.

**Only in the Windows app**

- **Gaveta Cam** virtual webcam, without OBS, with the same picture adjustments.
- **Background blur**, off by default and processed entirely on the PC (MediaPipe).

## How it works

```
phone (owns the random ID) ──WebRTC video──▶ PC page
          │                └──WebRTC video──▶ OBS browser source
          └── pairing only: public PeerJS broker
```

A static site with no backend of its own. Each viewer gets its own video call, so every extra viewer costs the phone more upload.

## Privacy and security

- **Anyone with the link (QR, camera link or OBS link) can watch your camera** while the phone page is open, and can also adjust the picture, switch the camera and revoke it. There is no password.
- The microphone is never started remotely: only the button on the phone turns it on, and it is off again after a reload.
- Background blur runs on your PC; no image is sent anywhere for it.
- **Never tap "Start camera" on a link someone else sent you.** The camera only starts after that tap; reloading the tab reconnects, opening the link again asks again.
- The pairing ID is 128 random bits, stored in the PC browser and passed in the URL fragment (`#`), which is not sent to the web server.
- **Pairing goes through the public [PeerJS](https://peerjs.com) broker**, a third party. It sees the ID, IP addresses and connection metadata. Its operator could in theory use the ID to connect to your camera.
- **The other end can see your IP address**, as usual with WebRTC.
- Video is encrypted (DTLS-SRTP) and the site does not record it. The host (Vercel) logs requests like any website.
- When you replace a link, the connected phone is told to turn the old one off. If it was not connected at that moment, close the old page on it.

- The home page and the PC screen (`/app`) count visits anonymously with Vercel Web Analytics (no cookies). The camera and OBS screens do not load it, and URLs are sent without query or fragment, so the pairing ID is not included.

## Limitations

- Internet is required for pairing, even on the same network.
- Keep both devices on the same network. PeerJS 1.5 ships with Google's STUN server and PeerJS TURN relays configured (a relayed stream would stay encrypted), but the TURN hostnames did not resolve when checked on 2026-12-08, so across different or restrictive networks it may not connect.
- The phone page must stay open, in the foreground, with the screen on.
- The virtual webcam exists on Windows only. There is no virtual microphone: for Meet or Zoom to hear the phone you need a virtual audio cable installed separately (VB-CABLE, for example).
- The installer is not signed, so Windows shows a warning.

**What has been tested**

- With a real iPhone: video in OBS and Google Meet; on the Windows app, Meet in Opera GX, and (2026-12-08) 1080p, PC controls, microphone and background blur.
- Automated tests with a fake camera: pairing, both viewers, reconnection, quality, controls, microphone, link replacement and security headers; on the Windows app, what "Gaveta Cam" actually delivers (30 fps at 720p and 1080p, about 28 fps at 720p with blur, on the author's PC).
- Not tested yet: Android, Zoom, a PC that never had the project, and the microphone through a virtual cable in a call.

## How to help

You do not need to code:

- **Tell us how it went on your device.** Fill in the [two-minute form](https://github.com/CorreaJhow/gaveta-cam/issues/new?template=aparelho.yml): phone, PC browser, call program, what worked and what did not. Failures are as useful as successes.
- **Try what nobody has tried yet:** Android, Zoom, Teams, Discord, a clean Windows PC, the microphone with a virtual cable.
- **Suggest an idea** or report a bug in the [issues](https://github.com/CorreaJhow/gaveta-cam/issues).
- **Star the repository** or share it with someone who has a phone in a drawer.

If you code, these are open problems (open an issue first, so we agree on the approach):

- Connecting across different networks (a TURN server that works).
- Code signing for the installer, ideally a free option for open source.
- A virtual webcam for macOS or Linux.

Pull requests are welcome: [CONTRIBUTING.md](CONTRIBUTING.md) explains how to run and test.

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
app/          Windows app (C#, WebView2): virtual camera, blur, installer
test/         end-to-end tests (site and app)
specs/        scope and acceptance criteria
docs/         README images
vercel.json   security headers and the /app route
```

Stack: Vite, Tailwind CSS, PeerJS, qrcode-generator. Windows app: .NET 10, WinForms, WebView2, WebGL2, MediaPipe, Inno Setup, UnityCapture.

## License

[MIT](LICENSE) © Jhonatas Correa
