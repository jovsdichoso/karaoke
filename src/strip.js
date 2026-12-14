const W = 640
const H = 480
const PAD = 32
const FOOTER = 110

export function makeStrip(shots, color, caption) {
  const canvas = document.createElement('canvas')
  canvas.width = W + PAD * 2
  canvas.height = PAD + shots.length * (H + PAD) + FOOTER
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = color
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  shots.forEach((shot, i) => ctx.drawImage(shot, PAD, PAD + i * (H + PAD)))

  ctx.fillStyle = color === '#ffffff' ? '#222222' : '#ffffff'
  ctx.textAlign = 'center'
  ctx.font = 'bold 40px sans-serif'
  ctx.fillText(caption || 'Karaoke Night', canvas.width / 2, canvas.height - 62, W)
  ctx.font = '24px sans-serif'
  ctx.fillText(new Date().toLocaleDateString(), canvas.width / 2, canvas.height - 26)
  return canvas.toDataURL('image/png')
}
