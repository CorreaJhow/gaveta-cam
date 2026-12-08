export function peerError(err) {
  if (err.type === 'unavailable-id') return 'Este link já está em uso por outra câmera (ou aba). Tentando de novo…'
  if (err.type === 'peer-unavailable') return 'Esperando o celular. Abra a câmera pelo QR code.'
  if (err.type === 'browser-incompatible') return 'Este navegador não suporta WebRTC.'
  return `Pareamento falhou (${err.type}). Confira a internet. Tentando de novo…`
}
