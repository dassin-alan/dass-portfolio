// Both readers use native disclosure controls, including in the offline build.
export function mountExhibits(host, cases, place = null) {
  function add(parent, type, value) {
    const el = document.createElement(type)
    el.textContent = value
    parent.append(el)
    return el
  }
  const group = document.createElement('section')
  group.className = 'casebook'
  group.setAttribute('aria-label', '工程案例')
  add(group, 'h3', place == null ? '工程案例' : '在这里读一篇工程案例')
  cases.forEach((item, i) => {
    if (place != null && item.place !== place) return
    const row = add(group, 'details', '')
    row.id = 'case-' + item.repo
    const label = add(row, 'summary', '')
    add(label, 'small', String(i + 1).padStart(2, '0') + '   ' + item.title)
    add(label, 'strong', item.question)
    const page = add(row, 'article', '')
    add(page, 'p', item.setup)
    for (const [title, field] of [['最初的错误','failure'],['怎么改','design'],['验证到哪里','result']]) {
      add(page, 'h4', title)
      add(page, 'p', item[field])
    }
    add(page, 'h4', '从仓库根目录复现')
    add(page, 'code', item.command)
    const source = add(page, 'a', 'GitHub · ' + item.title + ' ↗')
    source.href = 'https://github.com/dassin-alan/' + item.repo
    source.target = '_blank'
    source.rel = 'noopener noreferrer'
    const back = add(page, 'button', '收起并返回目录 ↑')
    back.type = 'button'
    back.onclick = () => { row.open = false; label.focus(); label.scrollIntoView({block:'center'}) }
  })
  if (group.querySelector('details')) host.append(group)
  if (place == null) {
    const direct = [...group.querySelectorAll('details')].find(row => '#' + row.id === location.hash)
    if (direct) {
      direct.open = true
      direct.querySelector('summary').focus()
    }
  }
}
