// Analytics is optional. Keep the archive independent of Google's availability.
;(() => {
  const id = 'G-Z5RB20P4SS'
  const pref = 'sourmimosa:analytics:v1'
  const duration = 180 * 86400
  const banner = document.getElementById('cookie-choice')
  const panel = document.getElementById('privacy-options')
  const settings = document.getElementById('privacy-settings')
  const status = document.getElementById('privacy-status')
  const live = location.hostname === 'www.sourmimosa.com' && location.protocol === 'https:'
  let ready = false, current, previous = '', expiryTimer

  function preference() {
    try {
      const saved = JSON.parse(localStorage.getItem(pref))
      if (saved && saved.until > Date.now() && ['allow','decline'].includes(saved.value)) return saved
    } catch {}
    return null
  }

  function forgetCookies() {
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const scope of ['', '; Domain=www.sourmimosa.com', '; Domain=sourmimosa.com']) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure' + scope
      }
    }
  }

  function gtag() { window.dataLayer.push(arguments) }
  const adsOff = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'}
  function start() {
    if (ready || !live || !current || choice?.value !== 'allow') return
    ready = true
    window.dataLayer = window.dataLayer || []
    const config = {
      send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_expires:duration, cookie_update:false, cookie_flags:'SameSite=Lax;Secure'
    }
    // Load only after opt-in. Set defaults before initialisation to avoid an extra view of /.
    gtag('consent', 'default', {...adsOff, analytics_storage:'granted'})
    gtag('set', {...config, ...current})
    gtag('js', new Date())
    gtag('config', id, config)
    const script = document.createElement('script')
    script.async = true
    script.referrerPolicy = 'origin'
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
    document.head.appendChild(script)
  }

  // Do not put search terms, profile parameters, full referrers or email links into reports.
  function campaign() {
    const source = new URLSearchParams(location.search), safe = new URLSearchParams()
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content']) {
      const v = source.get(key)
      if (v && /^[a-z][a-z0-9_-]{0,54}$/i.test(v) && !/\d{6}/.test(v)) safe.set(key,v)
    }
    return safe.size ? '?' + safe.toString() : ''
  }
  function referrer() {
    try {
      const url = new URL(document.referrer)
      if (/^https?:$/.test(url.protocol) && url.origin !== location.origin) return url.origin + '/'
    } catch {}
    return ''
  }
  function event(name, content) {
    if (!ready || !current || choice?.value !== 'allow') return
    const params = {...current, send_to:id}
    if (content) params.content_name = content.slice(0,100)
    gtag('event', name, params)
  }
  function measure() {
    if (choice?.value !== 'allow' || !current || !live) return
    start()
    // Updates also give automatically collected engagement the right page context.
    gtag('set', current)
    event('page_view')
    if (current.content_group === 'Guide') event('elite_guide_view',current.page_title)
    if (current.content_group === 'Partnerships') event('work_with_genta_view')
    previous = current.page_location.split('?')[0]
  }
  window.siteMetrics = {
    view(path,title,group) {
      // The hash router serves every entry at /. Report each as a distinct virtual page.
      current = {
        page_location:location.origin + path + (previous ? '' : campaign()),
        page_referrer:previous || referrer(), page_title:title, content_group:group
      }
      measure()
    },
    event
  }

  let choice = preference()
  function refresh() {
    clearTimeout(expiryTimer)
    banner.hidden = !!choice
    settings.hidden = false
    status.textContent = choice?.value === 'allow' ? 'Analytics allowed' : 'Analytics off'
    if (choice) {
      expiryTimer = setTimeout(() => {
        choice = preference()
        refresh()
      }, Math.min(2147483647, Math.max(0,choice.until - Date.now())))
    }
    if (choice?.value === 'allow') {
      if (!ready) measure()
    } else {
      if (ready) {
        window['ga-disable-' + id] = true
        gtag('consent','update',{...adsOff,analytics_storage:'denied'})
      }
      forgetCookies()
      if (ready) location.reload()
    }
  }
  function choose(value) {
    choice = {value, until:Date.now() + duration * 1000}
    try { localStorage.setItem(pref,JSON.stringify(choice)) } catch {}
    if (panel.open) panel.close()
    refresh()
  }
  settings.onclick = document.getElementById('privacy-more').onclick = () => panel.showModal()
  for (const button of document.querySelectorAll('[data-analytics-choice]')) {
    button.onclick = () => choose(button.dataset.analyticsChoice)
  }
  window.addEventListener('storage', e => {
    if (e.key === pref || e.key === null) { choice = preference(); refresh() }
  })
  window.addEventListener('pageshow', e => {
    if (e.persisted) { choice = preference(); refresh() }
  })
  refresh()
})()
