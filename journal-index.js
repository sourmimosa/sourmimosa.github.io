// Each story is a single server-rendered link, also usable with JavaScript disabled.
(() => {
  const root = document.querySelector('.j-index')
  if (!root) return
  const find = root.querySelector('.j-find')
  const query = find.querySelector('#journal-query')
  const tag = find.querySelector('#journal-tag')
  const sort = find.querySelector('#journal-sort')
  const reset = root.querySelector('#journal-reset')
  const edition = root.querySelector('.j-edition')
  const grid = edition.querySelector('.j-grid')
  const list = root.querySelector('.j-list')
  const heading = root.querySelector('.j-list-head')
  const status = heading.querySelector('[role=status]')
  const fold = s => s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
  const articles = [...root.querySelectorAll('a[data-tag]')].map(link => ({
    link, tag: link.dataset.tag, date: link.dataset.date,
    terms: fold(link.dataset.search), title: link.querySelector('h2')
  }))

  // Keep the first 22 editor-selected stories visible, including the four featured ones.
  const initialCount = 22
  const remaining = Math.max(0, articles.length - initialCount)
  let expanded = false
  const more = document.createElement('div')
  more.className = 'j-more'
  more.hidden = true
  const toggle = document.createElement('button')
  toggle.type = 'button'
  toggle.className = 'btn'
  list.id = 'journal-archive'
  toggle.setAttribute('aria-controls', list.id)
  more.append(toggle)
  list.after(more)

  function show() {
    const term = fold(query.value)
    const words = term.split(' ').filter(Boolean)
    const active = !!query.value.trim() || !!tag.value || sort.value !== 'editorial'
    heading.hidden = !active && articles.length <= 4
    heading.querySelector('h2').hidden = active
    reset.hidden = !active
    edition.hidden = active
    more.hidden = active || remaining === 0
    toggle.setAttribute('aria-expanded', String(expanded))
    toggle.textContent = expanded ? 'Show fewer articles' : 'See more articles (' + remaining + ')'
    if (!active) {
      status.textContent = ''
      articles.forEach((a, i) => { a.link.hidden = !expanded && i >= initialCount })
      edition.prepend(articles[0].link)
      grid.replaceChildren(...articles.slice(1,4).map(a => a.link))
      list.replaceChildren(...articles.slice(4).map(a => a.link))
      return
    }
    const ordered = [...articles]
    const compare = (a,b) => a.localeCompare(b, document.documentElement.lang || 'en')
    if (sort.value === 'newest') ordered.sort((a,b) => b.date.localeCompare(a.date))
    if (sort.value === 'oldest') ordered.sort((a,b) => a.date.localeCompare(b.date))
    if (sort.value === 'title') ordered.sort((a,b) => compare(a.title.textContent, b.title.textContent))
    if (sort.value === 'group') ordered.sort((a,b) => compare(a.tag,b.tag))
    const rows = document.createDocumentFragment()
    let group, count = 0
    for (const a of ordered) {
      const text = a.terms + ' ' + fold(a.title.textContent + ' ' + a.link.querySelector('.j-kicker').textContent)
      const matches = (!tag.value || a.tag === tag.value) && words.every(word => (/^[a-z0-9]+$/.test(word) ? (' ' + text).includes(' ' + word) : text.includes(word)))
      a.link.hidden = !matches
      if (matches) {
        count++
        if (sort.value === 'group' && a.tag !== group) {
          const title = document.createElement('h2')
          title.className = 'j-group'
          title.textContent = group = a.tag
          rows.append(title)
        }
      }
      rows.append(a.link)
    }
    list.replaceChildren(rows)
    status.textContent = count ? count + (count === 1 ? ' entry' : ' entries') : 'No articles found'
  }

  function change() {
    show()
    // Preserve search on Back without sharing typed text in URLs or analytics.
    const url = new URL(location.href)
    if (tag.value) url.searchParams.set('tag', tag.value)
    else url.searchParams.delete('tag')
    if (sort.value !== 'editorial') url.searchParams.set('sort', sort.value)
    else url.searchParams.delete('sort')
    try { history.replaceState({...history.state, journalQuery:query.value, journalExpanded:expanded}, '', url) } catch {}
  }
  function restore() {
    const params = new URLSearchParams(location.search)
    query.value = history.state?.journalQuery || ''
    expanded = Boolean(history.state?.journalExpanded)
    const category = fold(params.get('tag') || '')
    tag.value = [...tag.options].find(o => fold(o.value) === category)?.value || ''
    sort.value = params.get('sort') || 'editorial'
    if (sort.selectedIndex < 0) sort.value = 'editorial'
    show()
  }
  toggle.addEventListener('click', () => {
    expanded = !expanded
    change()
    if (expanded) {
      // Keep the reader at the start of the newly visible archive.
      articles[initialCount]?.link.focus({preventScroll:true})
      articles[initialCount]?.link.scrollIntoView({block:'nearest'})
    } else {
      toggle.focus({preventScroll:true})
      toggle.scrollIntoView({block:'nearest'})
    }
  })
  query.addEventListener('input',change)
  tag.addEventListener('change',change)
  sort.addEventListener('change',change)
  reset.addEventListener('click',() => {
    query.value = tag.value = ''
    sort.value = 'editorial'
    change()
    query.focus({preventScroll:true})
  })
  window.addEventListener('pageshow',event => { if (event.persisted) restore() })
  restore()
  find.hidden = false
})()
