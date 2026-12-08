# gaveta-cam

**English** | [Português](README.pt-BR.md)

Turn the old phone in your drawer into a webcam for your PC. Open a page, scan a QR code, done. No app, no account, no database, no backend of its own.

Live: https://gaveta-cam.vercel.app

## Features

- Scan a QR code on the PC and the phone camera shows up (iPhone/Safari or Android/Chrome)
- Switch between front and back camera
- Rotate (90° steps) and mirror, from the PC or the phone; applies to OBS too and survives reloads
- Keeps the phone screen on (Wake Lock), with a warning when unsupported
- Clean video-only link for an OBS Browser Source (then use OBS Virtual Camera)
- Reconnects on its own after drops and page reloads
- Generate a new link to invalidate the previous one

Video only, no audio.

## Quick start

Requires Node 22.12+ and both devices on the same network.

```bash
npm install
npm run dev
```

1. On the PC open `https://localhost:5183` and accept the self-signed certificate warning.
2. Scan the QR code with the phone and tap **Start camera** (reloading the tab reconnects on its own). Accept the warning there too (Safari: *Show Details* → *visit this website*; Chrome: *Advanced* → *Proceed*) and allow the camera.
3. Keep the phone page open, screen on, preferably in landscape.

Always open the same address on the PC: the pairing ID is stored per origin.

### OBS

1. Copy the OBS link shown on the PC page.
2. OBS → *Sources* → *+* → *Browser*, paste it, set width 1280 and height 720.

Shortcut: drag the "arraste este link" link from the PC page into the OBS window and confirm; the Browser source is created at 1280x720.

3. *Start Virtual Camera* and pick "OBS Virtual Camera" in Zoom, Meet, etc.

On the hosted (HTTPS) version, both devices just need internet: open the site, scan, done. No certificate warning, and the OBS link is on the same address.

In development the link is `http://127.0.0.1:5184/...`, because the OBS browser rejects self-signed certificates. It only works with OBS on the same PC, while `npm run dev` is running.

### Troubleshooting

- **Phone cannot open the page:** allow Node.js in the firewall, and check that the router does not isolate Wi-Fi clients (common on guest networks).
- **QR code has the wrong IP** (VPN, virtual adapters): set `LAN_IP=192.168.x.x` before `npm run dev`.

## Privacy and security

- **Anyone with the link (QR, camera link or OBS link) can watch your camera** while the phone page is open, and can also rotate, mirror and revoke it. There is no password. Do not share it or show it on stream; the PC page hides the QR and links once video arrives.
- **Never tap "Start camera" on a link someone else sent you.** The camera only starts after that tap; the approval lasts for that browser tab (reloads reconnect, opening the link again asks again).
- The pairing ID is 128 random bits, kept in the PC browser's `localStorage` and passed in the URL fragment (`#`), which is not sent to the web server. **Generate new link** on the PC page replaces it: scan the new QR and paste the new link into OBS. The connected phone is told to turn off the old one. If it was not connected at that moment, close the old page on it.
- **Signaling goes through the public [PeerJS](https://peerjs.com) broker**, a third party. It sees the pairing ID, IP addresses and connection metadata. Its operator could in theory use the ID to connect to your camera.
- **The other end can see your IP address**, as usual with WebRTC.
- Video is encrypted (DTLS-SRTP). PeerJS 1.5 ships with Google's STUN server and PeerJS TURN relays configured by default; a relayed stream would stay encrypted. The TURN hostnames did not resolve when checked on 2026-12-08, so in practice only direct connections worked: across different or restrictive networks it may not connect.
- The hosted version sends a Content-Security-Policy and other security headers (`vercel.json`). Internet access is required, even on a local network.

## Development

```bash
npm run build   # static site in dist/, host it on any HTTPS static hosting
npm test        # end-to-end with a fake camera; needs internet and Chrome (or BROWSER=msedge)
                # SITE=https://your-deploy npm test runs it against a published site
```

Stack: Vite, Tailwind CSS, PeerJS, qrcode-generator. The phone owns the pairing ID; every viewer (PC, OBS) connects to it and receives its own video call, so each viewer adds upload load on the phone.

The interface is available in Portuguese and English (picked from the browser, switchable on the page).

## License

[MIT](LICENSE) © Jhonatas Correa
