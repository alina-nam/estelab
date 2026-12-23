const portrait = document.querySelector('.portrait')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let frameId, position = 74
function scanTo(next, duration = 180) {
  cancelAnimationFrame(frameId)
  const from = position, start = performance.now()
  function move(t) {
    const fraction = Math.min(1, Math.max(0, (t - start) / duration))
    position = from + (next - from) * (1 - (1 - fraction) ** 3)
    portrait.style.setProperty('--y', position + '%')
    if (fraction < 1) frameId = requestAnimationFrame(move)
  }
  frameId = requestAnimationFrame(move)
}
if (!reduce.matches) {
  position = 6
  scanTo(74, 1550)
}
portrait.addEventListener('pointermove', e => {
  if (reduce.matches || e.pointerType === 'touch') return
  const box = portrait.getBoundingClientRect()
  scanTo(Math.max(1, Math.min(99, (e.clientY - box.top) * 100 / box.height)))
})
portrait.addEventListener('pointerleave', () => scanTo(74, 670))

const viewer = document.querySelector('dialog')
const stage = viewer.querySelector('.stage')
const zoom = viewer.querySelector('.zoom')
function resizePhoto(x, y) {
  const b = stage.getBoundingClientRect()
  const u = x == null ? .5 : (x - b.left) / b.width
  const v = y == null ? .5 : (y - b.top) / b.height
  const large = stage.classList.toggle('enlarged')
  zoom.textContent = large ? 'Уменьшить' : 'Увеличить'
  stage.scrollLeft = large ? u * stage.scrollWidth - b.width / 2 : 0
  stage.scrollTop = large ? v * stage.scrollHeight - b.height / 2 : 0
}
zoom.onclick = () => resizePhoto()
viewer.querySelector('.close').onclick = () => viewer.close()
viewer.addEventListener('click', e => {
  if (e.target === viewer || e.target === stage) viewer.close()
})
viewer.addEventListener('close', () => {
  const video = stage.querySelector('video')
  if (video) {
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
  stage.replaceChildren()
  stage.classList.remove('enlarged')
})
document.querySelectorAll('[data-image],[data-video]').forEach(a => {
  a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !viewer.showModal) return
    e.preventDefault()
    const isVideo = a.hasAttribute('data-video')
    const media = document.createElement(isVideo ? 'video' : 'img')
    viewer.classList.toggle('tall', a.hasAttribute('data-tall'))
    viewer.querySelector('#viewer-title').textContent = a.closest('article').querySelector('h3').textContent
    zoom.hidden = isVideo
    zoom.textContent = 'Увеличить'
    if (isVideo) {
      media.controls = true
      media.playsInline = true
      media.style.aspectRatio = viewer.classList.contains('tall') ? '9/16' : '16/9'
    } else {
      media.alt = a.querySelector('img').alt
      media.onclick = e => resizePhoto(e.clientX, e.clientY)
    }
    media.src = a.href
    stage.replaceChildren(media)
    viewer.showModal()
    if (isVideo) media.play().catch(() => {})
  })
})
