import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vite'

const port = Number(process.env.PORT) || 5183
const obsPort = port + 1

// IP que o celular enxerga; LAN_IP=x.x.x.x sobrescreve se escolher a placa errada
function lanIp() {
  if (process.env.LAN_IP) return process.env.LAN_IP
  const all = Object.entries(networkInterfaces()).flatMap(([name, list]) =>
    list
      .filter((i) => i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254.'))
      .map((i) => ({ name, ip: i.address })),
  )
  const real = all.filter((i) => !/vethernet|virtual|vmware|wsl|tailscale|vpn/i.test(i.name))
  return (real.find((i) => i.ip.startsWith('192.168.')) ?? real[0] ?? all[0])?.ip ?? ''
}

// O navegador do OBS recusa certificado autoassinado: ele usa este HTTP, só em 127.0.0.1
const obsHttp = {
  name: 'obs-http',
  configureServer(server) {
    const http = createServer(server.middlewares).listen(obsPort, '127.0.0.1')
    server.httpServer.on('close', () => http.close())
    server.httpServer.once('listening', () =>
      setTimeout(() => console.log(`\n  Celular acessa: https://${lanIp()}:${port}\n  OBS usa:        http://127.0.0.1:${obsPort}\n`), 100),
    )
  },
}

export default defineConfig(({ command }) => ({
  plugins: [tailwindcss(), basicSsl(), obsHttp],
  server: { host: true, port, strictPort: true },
  define: {
    __LAN_IP__: JSON.stringify(command === 'serve' ? lanIp() : ''),
    __PORT__: port,
  },
}))
