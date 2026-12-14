'use strict'

const select = selector => document.querySelector(selector)
function element(tag, className = '', text = '') {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}

function contactLink(label, url, icon, primary = false) {
  const link = element('a', primary ? 'btn' : 'icon')
  link.setAttribute('aria-label', label)
  link.title = label
  link.href = url
  link.innerHTML = '<svg aria-hidden="true"><use href="#i-' + icon + '"/></svg>'
  if (primary) link.append(label)
  return link
}

select('.brand').append(resume.initials, element('span', '', '.'))
select('h1').append(resume.name, element('span', '', '.'))
select('.role').textContent = resume.role
select('.intro').textContent = resume.intro
for (const row of document.querySelectorAll('.links')) {
  row.append(
    contactLink('Get in touch', 'mailto:' + resume.email, 'mail', true),
    contactLink('LinkedIn', resume.linkedin, 'linkedin'),
    contactLink('GitHub', resume.github, 'github')
  )
}

const copy = element('button', 'copy', resume.email)
copy.setAttribute('aria-label', 'Copy email address ' + resume.email)
copy.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"><use href="#i-copy"/></svg>')
const feedback = element('span', 'feedback')
feedback.setAttribute('role', 'status')
select('footer .wrap').append(copy, feedback)
let timeout
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(resume.email)
    feedback.textContent = 'Email copied'
  } catch {
    const selection = window.getSelection()
    const range = document.createRange()
    range.selectNodeContents(copy.firstChild)
    selection.removeAllRanges()
    selection.addRange(range)
    feedback.textContent = 'Email selected. Use your device’s copy command.'
  }
  clearTimeout(timeout)
  timeout = setTimeout(() => { feedback.textContent = '' }, 3000)
})

function section(id, title) {
  const block = element('section', 'content')
  block.id = id
  const heading = element('div', 'heading')
  heading.append(element('h2', '', title))
  block.append(heading)
  select('#resume').append(block)
  return block
}

const jobs = section('experience', 'Experience')
const expand = element('button')
jobs.querySelector('.heading').append(expand)
const entries = resume.experience.map((job, index) => {
  const details = element('details')
  const summary = element('summary')
  const label = element('span', 'job')
  const plus = element('span', 'plus')
  plus.setAttribute('aria-hidden', 'true')
  label.append(element('span', 'title', job.title), element('span', 'company', job.company + ' · ' + job.location))
  summary.append(element('span', 'date', job.date), label, plus)
  const detail = element('div', 'detail')
  const list = element('ul')
  for (const point of job.points) list.append(element('li', '', point))
  detail.append(list)
  details.append(summary, detail)
  jobs.append(details)
  details.open = index === 0
  return details
})
const allOpen = () => entries.every(entry => entry.open)
function updateExpand() {
  expand.textContent = allOpen() ? 'Collapse all' : 'Expand all'
}
entries.forEach(entry => entry.addEventListener('toggle', updateExpand))
expand.addEventListener('click', () => {
  const open = !allOpen()
  entries.forEach(entry => { entry.open = open })
  updateExpand()
})
updateExpand()

const skills = section('skills', 'Technical skills')
for (const [name, items] of Object.entries(resume.skills)) {
  const group = element('div', 'skill')
  const tags = element('ul', 'tags')
  for (const item of items) tags.append(element('li', '', item))
  group.append(element('h3', '', name), tags)
  skills.append(group)
}
const education = section('education', 'Education & certification')
for (const item of resume.education) {
  const row = element('div', 'degree')
  const description = element('div')
  description.append(element('h3', '', item.title), element('p', 'company', item.organization))
  row.append(element('span', 'date', item.date), description)
  education.append(row)
}

const menu = select('#menu')
const header = select('header')
function setMenu(open) {
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  select('#menu use').setAttribute('href', open ? '#i-close' : '#i-menu')
}
menu.addEventListener('click', () => setMenu(!header.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
const sections = [select('#about'), jobs, skills, education, select('#contact')]
const links = sections.map(block => {
  const link = element('a', '', block.id[0].toUpperCase() + block.id.slice(1))
  link.href = '#' + block.id
  select('nav').append(link)
  return link
})
function updateNavigation() {
  header.classList.toggle('solid', window.scrollY > 20)
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
  // Short sections near the end can share the same scroll position.
  const target = links.findIndex(link => link.hash === location.hash)
  const atEnd = target >= 0 && sections[target].getBoundingClientRect().top >= header.offsetHeight - 1
  const current = bottom ? (atEnd ? target : sections.length - 1) : sections.findLastIndex(
    item => item.getBoundingClientRect().top <= header.offsetHeight + 50
  )
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', updateNavigation, {passive: true})
window.addEventListener('resize', updateNavigation)
window.addEventListener('hashchange', updateNavigation)
updateNavigation()

const toggle = select('#theme')
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  toggle.setAttribute('aria-pressed', String(dark))
  toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
}
try { applyTheme(localStorage.getItem('theme') === 'dark') } catch { applyTheme(false) }
toggle.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme !== 'dark')
  try { localStorage.setItem('theme', document.documentElement.dataset.theme) } catch {}
})

let previous
window.addEventListener('beforeprint', () => {
  previous = entries.map(entry => entry.open)
  entries.forEach(entry => { entry.open = true })
})
window.addEventListener('afterprint', () => {
  entries.forEach((entry, i) => { entry.open = previous[i] })
})
