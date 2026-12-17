const lessons = document.querySelector('.lessons')
if (lessons) {
  const controls = document.querySelector('.views')
  controls.hidden = false
  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      lessons.classList.toggle('grid-view', button.dataset.layout === 'grid')
      for (const option of controls.querySelectorAll('button')) {
        option.setAttribute('aria-pressed', String(option === button))
      }
    })
  }
}

const frame = document.querySelector('[data-embed]')
const playerTitle = frame.querySelector('iframe')?.title || frame.dataset.lesson
let youtube
let apiRequested = false

// Reuse the embedded player for chapter jumps. If the API is still loading
// or blocked, the normal iframe and timestamp links still work.
function attachPlayer() {
  const iframe = frame.querySelector('iframe')
  if (!iframe || youtube) return
  if (!window.YT?.Player) {
    if (apiRequested) return
    apiRequested = true
    window.onYouTubeIframeAPIReady = attachPlayer
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.append(script)
    return
  }
  function onState({ target, data }) {
    if (target !== youtube) return
    if (data === YT.PlayerState.PLAYING || data === YT.PlayerState.ENDED) {
      frame.dispatchEvent(new CustomEvent('playback', { detail: {
        playing: data === YT.PlayerState.PLAYING, seconds: Math.floor(target.getCurrentTime())
      } }))
    }
  }
  youtube = new YT.Player(iframe, {
    host: 'https://www.youtube-nocookie.com',
    events: {
      onReady: ({ target }) => onState({ target, data: target.getPlayerState() }),
      onStateChange: onState
    }
  })
}
attachPlayer()

function clearPlayer() {
  youtube?.destroy()
  youtube = null
  frame.replaceChildren()
}

function play(start) {
  if (youtube?.seekTo) {
    youtube.seekTo(Number(start), true)
    youtube.playVideo()
    return
  }
  clearPlayer()
  const player = document.createElement('iframe')
  player.title = playerTitle
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
  player.allowFullscreen = true
  player.referrerPolicy = 'strict-origin-when-cross-origin'
  const params = new URLSearchParams({ enablejsapi: 1, origin: location.origin, autoplay: 1, start })
  player.src = frame.dataset.embed + '?' + params
  frame.replaceChildren(player)
  attachPlayer()
}

const dialog = document.querySelector('dialog')
if (dialog?.showModal) {
  dialog.addEventListener('close', clearPlayer)
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
}

for (const link of document.querySelectorAll('[data-watch], [data-seek]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if ('watch' in link.dataset) {
      if (!dialog?.showModal) return
      dialog.showModal()
      play(0)
    } else {
      play(link.dataset.seek)
      frame.scrollIntoView({ block: 'center' })
      frame.firstElementChild.focus({preventScroll:true})
    }
    event.preventDefault()
  })
}
