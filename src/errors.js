import { t } from './i18n.js'

export function peerError(err) {
  if (err.type === 'unavailable-id') return t('Este link já está em uso por outra câmera (ou aba). Tentando de novo…', 'This link is already in use by another camera (or tab). Retrying…')
  if (err.type === 'peer-unavailable') return t('Esperando o celular. Abra a câmera pelo QR code.', 'Waiting for the phone. Open the camera with the QR code.')
  if (err.type === 'browser-incompatible') return t('Este navegador não suporta WebRTC.', 'This browser does not support WebRTC.')
  return t(`Pareamento falhou (${err.type}). Confira a internet. Tentando de novo…`, `Pairing failed (${err.type}). Check your internet. Retrying…`)
}
