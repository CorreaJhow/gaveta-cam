# gaveta-cam

**English** | [Português](README.pt-BR.md)

Turn the old phone in your drawer into a webcam for your PC. Open a page, scan a QR code, done. No app, no account, no database, no backend of its own.

## Features

- Scan a QR code on the PC and the phone camera shows up (iPhone/Safari or Android/Chrome)
- Switch between front and back camera
- Keeps the phone screen on (Wake Lock), with a warning when unsupported
- Clean video-only link for an OBS Browser Source (then use OBS Virtual Camera)
- Reconnects on its own after drops and page reloads

Video only, no audio.

## Quick start

Requires Node 22.12+ and both devices on the same network.

```bash
npm install
npm run dev
```

1. On the PC open `https://localhost:5183` and accept the self-signed certificate warning.
2. Scan the QR code with the phone. Accept the warning there too (Safari: *Show Details* → *visit this website*; Chrome: *Advanced* → *Proceed*) and allow the camera.
3. Keep the phone page open, screen on, preferably in landscape.

Always open the same address on the PC: the pairing ID is stored per origin.

### OBS

1. Copy the OBS link shown on the PC page.
2. OBS → *Sources* → *+* → *Browser*, paste it, set width 1280 and height 720.
3. *Start Virtual Camera* and pick "OBS Virtual Camera" in Zoom, Meet, etc.

In development the link is `http://127.0.0.1:5184/...`, because the OBS browser rejects self-signed certificates. It only works with OBS on the same PC, while `npm run dev` is running.

### Troubleshooting

- **Phone cannot open the page:** allow Node.js in the firewall, and check that the router does not isolate Wi-Fi clients (common on guest networks).
- **QR code has the wrong IP** (VPN, virtual adapters): set `LAN_IP=192.168.x.x` before `npm run dev`.

## Privacy and security

- **Anyone with the link (QR, camera link or OBS link) can watch your camera** while the phone page is open. There is no password. Do not share it or show it on stream.
- The pairing ID is 128 random bits, kept in the PC browser's `localStorage` and passed in the URL fragment (`#`), which is not sent to the web server. To get a new one, clear the site data on the PC and scan again.
- **Signaling goes through the public [PeerJS](https://peerjs.com) broker**, a third party. It sees the pairing ID, IP addresses and connection metadata. Whoever runs it could in theory use the ID to connect.
- Video travels over WebRTC, encrypted (DTLS-SRTP), directly between devices when possible. PeerJS defaults also use Google's STUN server and PeerJS TURN relays; if a direct connection fails, the encrypted video may be relayed through them.
- Internet access is required, even on a local network.

## Development

```bash
npm run build   # static site in dist/, host it on any HTTPS static hosting
npm test        # end-to-end with a fake camera; needs internet and Chrome (or BROWSER=msedge)
```

Stack: Vite, Tailwind CSS, PeerJS, qrcode-generator. The phone owns the pairing ID; every viewer (PC, OBS) connects to it and receives its own video call, so each viewer adds upload load on the phone.

The interface is in Portuguese (pt-BR) for now.

## License

[MIT](LICENSE) © Jhonatas Correa
