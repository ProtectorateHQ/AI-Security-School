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
function play(start) {
  const player = document.createElement('iframe')
  player.title = 'How Prompt Injection Works, Explained With a Real Scam'
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
  player.allowFullscreen = true
  player.referrerPolicy = 'strict-origin-when-cross-origin'
  player.src = frame.dataset.embed + '?autoplay=1&start=' + start
  frame.replaceChildren(player)
}

const dialog = document.querySelector('dialog')
if (dialog?.showModal) {
  dialog.addEventListener('close', () => frame.replaceChildren())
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
