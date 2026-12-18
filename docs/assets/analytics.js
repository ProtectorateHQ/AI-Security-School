// Send only the school's explicit events. Never load tracking on local previews.
(() => {
  if (location.origin !== 'https://aisecurityschool.protectorate.io' ||
      navigator.doNotTrack === '1' || navigator.globalPrivacyControl ||
      !window.crypto?.randomUUID) return

  let device = crypto.randomUUID()
  try {
    const key = 'school_device_id'
    device = localStorage.getItem(key) || device
    localStorage.setItem(key, device)
  } catch { /* Storage is optional. Use a new anonymous ID for this page. */ }

  const page = location.pathname
  const properties = {
    token: 'e4270db87b4bad66a26f6b3fc90748b2', // Public Mixpanel project token
    distinct_id: device,
    $device_id: device,
    $current_url: location.origin + page,
    page
  }
  if (document.referrer) properties.$referring_domain = new URL(document.referrer).hostname
  const query = new URLSearchParams(location.search)
  for (const name of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = query.get(name)
    if (value && /^[a-z0-9 ._-]{1,80}$/i.test(value)) properties[name] = value
  }

  function track(event, fields) {
    const data = { event, properties: {
      ...properties, ...fields, time: Date.now(), $insert_id: crypto.randomUUID()
    } }
    fetch('https://api.mixpanel.com/track/?ip=0&verbose=1', {
      method: 'POST',
      body: new URLSearchParams({ data: JSON.stringify(data) }),
      keepalive: true,
      credentials: 'omit',
      referrerPolicy: 'no-referrer'
    }).catch(() => {}) // Blocked analytics must never interrupt navigation.
  }

  const container = document.querySelector('[data-embed]')
  const video = { video_id: container.dataset.embed.split('/').pop(), lesson: container.dataset.lesson }
  const lessonPage = container.closest('article') ? video : {}
  track('page_viewed', { title: document.title, ...lessonPage })
  for (const preview of document.querySelectorAll('.lessons details')) {
    preview.addEventListener('toggle', () => {
      if (preview.open) track('lesson_preview_opened', { lesson: preview.querySelector('strong').textContent })
    })
  }

  const products = new Map([
    ['emisar.dev', 'Emisar'],
    ['ryker.emisar.dev', 'Ryker'],
    ['coop.dryga.com', 'Coop']
  ])
  document.addEventListener('click', event => {
    const link = event.target.closest('a')
    if (!link) return
    const product = products.get(link.hostname)
    if (product) {
      track('product_link_clicked', { ...lessonPage, product, source: link.closest('footer') ? 'footer' : 'lesson' })
    } else if (link.hasAttribute('data-seek')) {
      track('chapter_selected', { ...video, seconds: Number(link.dataset.seek),
        source: link.closest('#transcript') ? 'transcript' : link.closest('.notes') ? 'notes' : 'chapters' })
    } else if (link.hostname === 'www.youtube.com') {
      track('youtube_link_clicked', link.pathname === '/watch'
        ? { ...video, destination: 'video' }
        : { destination: 'channel' })
    } else if (link.hash === '#transcript') {
      track('transcript_selected', video)
    }
  })

  // Pauses and chapter jumps are part of the same viewing.
  let started = false
  container.addEventListener('playback', ({ detail }) => {
    if (detail.playing && !started) {
      started = true
      track('video_started', { ...video, start_seconds: detail.seconds })
    } else if (!detail.playing && started) {
      started = false
      track('video_ended', video)
    }
  })
  container.closest('dialog')?.addEventListener('close', () => { started = false })
})()
