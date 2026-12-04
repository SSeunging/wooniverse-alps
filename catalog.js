// The catalog reads window.UNITS. File paths are relative to index.html.
(() => {
  'use strict'

  function pathFor(value, type) {
    if (typeof value !== 'string') return ''
    const path = value.trim().replace(/^\.\//, '')
    if (!path || /[\\:\x00-\x1f\x7f]/.test(path)) return ''
    if (!(type === 'pdf' ? /\.pdf$/i : /\.html?$/i).test(path)) return ''
    const parts = path.split('/')
    if (parts.some(p => !p || p === '.' || p === '..' || /%[\da-f]{2}/i.test(p))) return ''
    // Encode the actual filename, including spaces, Korean and # characters.
    try { return './' + parts.map(encodeURIComponent).join('/') } catch { return '' }
  }

  const normalize = s => String(s).normalize('NFKC').toLowerCase().replace(/\s+/g, '')
  const units = window.UNITS.map(unit => ({
    ...unit,
    topics: (unit.topics || []).map((topic, i) => ({
      title: topic.title,
      number: String(i + 1).padStart(2, '0'),
      key: normalize(unit.title + ' ' + topic.title),
      mark: 'wooniverse.alps.done.v1.' + unit.id + '.' + topic.title.normalize('NFC').replace(/[\s_]/g, '').toLowerCase(),
      pdf: pathFor(topic.pdf, 'pdf'),
      html: pathFor(topic.html, 'html')
    }))
  }))

  const paths = {
    peak: 'M1.5 20l9-16 9 16h-18zm6-10.6 3 2.4 3-2.4m2.8 4.9 2.3-3.8 4.4 9.5h-3.5',
    check: 'M6 12l4 4 8-8',
    close: 'M6 6L18 18M18 6L6 18',
    search: 'M17.5 10.5a7 7 0 1 0-14 0a7 7 0 1 0 14 0M16 16l5 5',
    download: 'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',
    pdf: 'M14 3H5v18h14V8ZM14 3v5h5M9 13h6m-6 4h4',
    html: 'M7 7l-5 5 5 5m10 0 5-5-5-5M14 4l-4 16',
    clock: 'M21 12a9 9 0 1 0-18 0a9 9 0 1 0 18 0M12 7v5l3 2'
  }
  const icon = k => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[k] + '"/></svg>'
  function element(tag, cls, text) {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    return e
  }

  const dialog = element('dialog')
  dialog.id = 'alps-library'
  dialog.setAttribute('aria-labelledby', 'cl-heading')
  dialog.innerHTML = `
    <div class="cl-head">
      <h2 id="cl-heading" tabindex="-1" autofocus>${icon('peak')}단원별 문제풀이</h2>
      <button class="cl-close" aria-label="문제 목록 닫기" title="닫기">${icon('close')}</button>
      <label class="cl-search">${icon('search')}<input type="search" aria-label="단원 또는 주제 검색" autocomplete="off" placeholder="단원 또는 주제 검색"></label>
    </div>
    <nav class="cl-filter" aria-label="단원 선택"></nav>
    <div class="cl-scroll" tabindex="0" aria-label="문제 목록">
      <p class="cl-notice">PDF 문제지와 HTML 문제풀이를 준비하고 있어요.</p>
      <div class="cl-list"></div>
    </div>
    <div class="cl-progress" hidden>
      <strong class="cl-progress-text"></strong>
      <progress aria-label="풀이 완료"></progress>
      <p class="cl-note"></p>
    </div>
    <div class="cl-summary" role="status"></div>`
  document.body.append(dialog)

  const get = sel => dialog.querySelector(sel)
  const input = get('input'), filter = get('.cl-filter'), list = get('.cl-list'), scroll = get('.cl-scroll')
  const summary = get('.cl-summary'), progress = get('.cl-progress')
  const ready = t => Boolean(t.pdf || t.html)
  const done = new Set(), toggles = new Map()
  let storageBlocked = false
  function loadMarks() {
    if (storageBlocked) return
    try {
      for (const t of units.flatMap(u => u.topics.filter(ready))) {
        if (localStorage.getItem(t.mark) === '1') done.add(t.mark)
        else done.delete(t.mark)
      }
    } catch { storageBlocked = true }
  }
  loadMarks()
  let selected = null
  const choices = [null, ...units].map(unit => {
    const button = element('button', 'cl-choice', unit?.title || '전체')
    if (unit) button.style.setProperty('--cl-unit', unit.color)
    button.onclick = () => select(unit, false)
    filter.append(button)
    return [unit, button]
  })

  function updateProgress() {
    const scope = selected ? [selected] : units
    const published = scope.flatMap(u => u.topics.filter(ready))
    progress.hidden = !published.length
    if (!published.length) return
    const total = published.length, solved = published.filter(t => done.has(t.mark)).length
    get('.cl-progress-text').textContent = (selected?.title || '전체 단원') + ' · 풀이 완료 ' + solved + ' / ' + total
    get('progress').max = total
    get('progress').value = solved
    get('.cl-note').textContent = (storageBlocked
      ? '저장이 차단되어 새로고침하면 변경한 표시가 사라져요.'
      : '완료 표시는 이 브라우저에만 저장돼요.') + ' 자동 채점이나 제출은 되지 않아요.'
    for (const [b, mark] of toggles) {
      b.setAttribute('aria-pressed', String(done.has(mark)))
      b.title = done.has(mark) ? '완료 표시 취소' : '풀이 완료로 표시'
    }
  }
  window.addEventListener('storage', event => {
    if (!event.key || event.key.startsWith('wooniverse.alps.done.v1.')) {
      loadMarks()
      if (dialog.open) updateProgress()
    }
  })

  function topicRow(topic) {
    const row = element('li', ready(topic) ? 'cl-row cl-ready' : 'cl-row')
    const number = element('span', 'cl-number', topic.number)
    number.setAttribute('aria-hidden', 'true')
    row.append(number, element('span', 'cl-topic', topic.title))
    const links = element('div', 'cl-links')
    function link(kind, symbol, text, download = false) {
      const a = element('a', 'cl-' + symbol)
      a.href = topic[kind]
      a.innerHTML = icon(symbol)
      if (download) { a.download = ''; a.title = text }
      else { a.target = '_blank'; a.rel = 'noopener noreferrer'; a.append(text) }
      a.setAttribute('aria-label', topic.title + ' ' + text + (download ? '' : ' (새 탭)'))
      links.append(a)
    }
    if (topic.pdf) {
      link('pdf', 'pdf', 'PDF 문제지')
      link('pdf', 'download', 'PDF 내려받기', true)
    }
    if (topic.html) link('html', 'html', 'HTML 문제풀이')
    if (ready(topic)) {
      const b = element('button', 'cl-done')
      b.innerHTML = icon('check') + '풀이 완료'
      b.setAttribute('aria-label', topic.title + ' 풀이 완료')
      toggles.set(b, topic.mark)
      b.onclick = () => {
        const mark = topic.mark, completed = !done.has(mark)
        if (completed) done.add(mark)
        else done.delete(mark)
        try {
          if (completed) localStorage.setItem(mark, '1')
          else localStorage.removeItem(mark)
        } catch { storageBlocked = true }
        updateProgress()
        summary.textContent = get('.cl-progress-text').textContent +
          (storageBlocked ? '. 저장이 차단되었습니다.' : '')
      }
      row.append(links, b)
    } else {
      const pending = element('span', 'cl-pending')
      pending.innerHTML = icon('clock') + '문제 준비 중'
      row.append(pending)
    }
    return row
  }

  function render() {
    const terms = input.value.trim().split(/\s+/).map(normalize).filter(Boolean)
    let count = 0, available = false
    toggles.clear()
    list.replaceChildren()
    for (const unit of selected ? [selected] : units) {
      const topics = unit.topics.filter(t => terms.every(term => t.key.includes(term)))
      if (!topics.length && terms.length) continue
      count += topics.length
      available ||= topics.some(ready)
      const section = element('section', 'cl-unit')
      section.style.setProperty('--cl-unit', unit.color)
      const heading = element('h3', '', unit.title)
      heading.append(element('small', '', '주제 ' + topics.length + '개'))
      section.append(heading)
      if (topics.length) {
        const rows = element('ul', 'cl-rows')
        for (const topic of topics) rows.append(topicRow(topic))
        section.append(rows)
      } else section.append(element('p', 'cl-empty', '문제 준비 중'))
      list.append(section)
    }
    const noMatch = !count && terms.length > 0
    get('.cl-notice').hidden = available || noMatch
    if (noMatch) {
      const empty = element('p', 'cl-empty', '검색 결과가 없어요.')
      empty.append(element('small', '', selected ? '전체 단원을 선택하거나 검색어를 바꿔 보세요.' : '다른 단원명이나 주제로 검색해 보세요.'))
      list.append(empty)
    }
    summary.textContent = (selected?.title || '전체 단원') + ', 주제 ' + count + '개'
    updateProgress()
    scroll.scrollTop = 0
  }
  input.oninput = render

  const route = /^#problems(?:\/([^/]*))?$/
  function sync() {
    const match = location.hash.match(route)
    if (!match) {
      if (dialog.open) dialog.close()
      return
    }
    let id
    try { id = decodeURIComponent(match[1] || '') } catch {}
    selected = units.find(unit => unit.id === id) || null
    if (!dialog.open) input.value = ''
    for (const [unit, button] of choices) button.setAttribute('aria-pressed', String(unit === selected))
    render()
    if (!dialog.open) dialog.showModal()
  }
  // Only opening adds a history entry. Back always leaves the catalog in one step.
  function select(unit, focusSearch) {
    const hash = '#problems' + (unit ? '/' + encodeURIComponent(unit.id) : '')
    if (!route.test(location.hash)) history.pushState({ alpsProblems: true }, '', hash)
    else history.replaceState(history.state, '', hash)
    sync()
    if (focusSearch) input.focus()
  }
  window.openLibrary = (unitId, focusSearch = false) =>
    select(units.find(unit => unit.id === unitId) || null, focusSearch)

  function close() {
    if (history.state?.alpsProblems) history.back()
    else {
      // A direct unit link has no base entry to go back to.
      history.replaceState(null, '', location.href.split('#')[0])
      sync()
    }
  }
  get('.cl-close').onclick = close
  dialog.oncancel = event => { event.preventDefault(); close() }
  dialog.onclick = event => {
    if (event.target !== dialog) return
    const bounds = dialog.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) close()
  }
  window.addEventListener('hashchange', sync)
  sync()
})()
