const stage = document.querySelector('#stage')
const baseline = document.querySelector('.baseline')
const comparison = document.querySelector('.comparison')
const params = new URLSearchParams(location.search)
const screens = ['hud', 'settings', 'camera', 'bag', 'school', 'pause', 'start', 'avatar']
const cameraStates = ['idle', 'pending', 'locked', 'failed', 'unsupported']
let screen = screens.includes(params.get('screen')) ? params.get('screen') : 'hud'
let view = 'after'
let camera = cameraStates.includes(params.get('state')) ? params.get('state') : 'idle'
let returnScreen = 'hud'
let tab = 'look'
let drag = true
let mapVisible = true
let confirming = false

const glyphs = {
  seed: '<path d="M12 21V11m0 4C4 15 3 9 4 5c5 0 8 3 8 8 0-6 4-9 8-9 1 6-2 9-8 9"/>',
  carrot: '<path d="M15 9c3-3 1-6 0-7m1 7c3 0 5-2 6-4M13 8c4-1 6 2 5 5-2 4-9 7-15 8 2-5 6-12 10-13Zm-6 7 3 1m1-5 3 1"/>',
  crayon: '<path d="m5 16 11-12 4 4L9 20l-5 1zM12 8l4 4M5 16l4 4"/>',
  star: '<path d="m12 3 2.7 5.6 6.3.9-4.6 4.4 1.1 6-5.5-3-5.5 3 1.1-6L3 9.5l6.3-.9z"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15"/>',
  bag: '<path d="M7 7V5a5 5 0 0 1 10 0v2m-11 0h12a3 3 0 0 1 3 3v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a3 3 0 0 1 3-3Zm-3 6h18m-11 0v3h4v-3"/>',
  gear: '<path d="m10 2 4 0 1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3l-2-2 2-4 3 1 3-1z"/><circle cx="12" cy="12" r="3"/>',
  pause: '<path d="M7 4v16m10-16v16" stroke-width="4"/>',
  mouse: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 3v6m-5 1h10"/>',
  book: '<path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2Zm0 0v15M5 8l4 1m6 0 4-1"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 7-2 7-7 3 3-7z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  cloud: '<path d="M5 18a4 4 0 0 1 0-8 5 5 0 0 1 10-1 5 5 0 1 1 2 9z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
}

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`
}

function portrait(type) {
  const colors = { seed: '#7a9b59', cloud: '#6e9ca3', sun: '#da9a3c' }
  const tops = {
    seed: '<path d="M24 19q-2-12 10-14 1 10-10 14" fill="#60834f" stroke="#263b2d" stroke-width="1.3"/>',
    cloud: '<path d="M15 16q-2-4 4-6 6-6 11 2 6-2 7 4z" fill="#e6ece4" stroke="#263b2d" stroke-width="1.3"/>',
    sun: '<path d="M21 15a5 5 0 1 1 10 0m-5-9V2m7 7 4-3m-18 3-4-3" fill="#ffda72" stroke="#734728" stroke-width="1.5" stroke-linecap="round"/>',
  }
  return `<svg class="portrait" viewBox="0 0 52 52" aria-hidden="true"><rect x="1" y="1" width="50" height="50" rx="13" fill="#f2dfb5" stroke="#806548"/>
    <path d="M8 49q0-14 18-14t18 14z" fill="${colors[type]}"/><rect x="14" y="20" width="24" height="21" rx="10" fill="#e5aa7c"/>
    <path d="M13 25q-3-12 13-12 10-1 14 9-7 5-27 3z" fill="${colors[type]}"/>
    ${tops[type]}<circle cx="22" cy="29" r="1.1" fill="#263b2d"/><circle cx="31" cy="29" r="1.1" fill="#263b2d"/>
    <path d="M24 33q2 3 5 0" stroke="#694534" stroke-linecap="round" fill="none"/></svg>`
}

function button(label, action, cls = '', glyph = '', attrs = '') {
  return `<button type="button" class="game-button ${cls}" data-action="${action}" ${attrs}>${glyph ? icon(glyph) : ''}${label}</button>`
}

function map() {
  return `<figure class="map plate" aria-label="Bản đồ nhỏ"><figcaption class="map-title">Bản đồ nhỏ ${icon('compass')}</figcaption>
    <svg viewBox="0 0 150 105" aria-hidden="true">
      <path d="M0 10 22 3l26 9 26-7 22 9 30-4 24 10v85H0z" fill="#c9dba7"/>
      <path d="M0 28 38 40 28 62 0 61zm118 63 32-16v30h-49z" fill="#a6bc82"/>
      <path d="M75 18v68M20 55h110M32 76l43-21 43 26" stroke="#f5e3ae" stroke-width="7" fill="none"/>
      <circle cx="75" cy="55" r="12" fill="#f8e9bd" stroke="#9b835e"/>
      <g stroke="#4d6348" stroke-width="1.5"><path d="m75 10-8 7v8h16v-8z" fill="#f9dc8a"/><path d="M20 53h13v10H20zm97-4h13v10h-13zM29 79h13v10H29zm68 6h13v10H97z" fill="#eee0c2"/></g>
      <g stroke="#58644c" stroke-width="1.6" fill="none"><path d="M24 57v-2a2 2 0 0 1 4 0v2m93-4v-2a2 2 0 0 1 4 0v2M33 83v-2a2 2 0 0 1 4 0v2m64 6v-2a2 2 0 0 1 4 0v2"/></g>
      <path d="m74 45 6 17-7-3-5 4z" fill="#365f43" stroke="#fff8e7" stroke-width="2"/><path d="M136 18v-9m-3 4 3-4 3 4" stroke="#263b2d" fill="none" stroke-width="1.5"/>
    </svg></figure>`
}

const inventory = [['seed', 'Hạt giống'], ['carrot', 'Cà rốt'], ['crayon', 'Hộp màu']]
const cameraLabels = {
  locked: 'Nhấn Esc để thả chuột.',
  pending: 'Đang bật nhìn bằng chuột…',
  failed: 'Không thể bật. Kéo chuột để nhìn quanh.',
  unsupported: 'Trình duyệt không hỗ trợ. Kéo chuột để nhìn quanh.',
}

function hud(cameraDemo = false, showPrompt = false, inert = false) {
  const status = cameraDemo && camera !== 'idle' ? `<span class="camera-status" role="status">${camera === 'locked' ? '<kbd aria-hidden="true">Esc</kbd>' : ''}${cameraLabels[camera]}</span>` : ''
  const capture = cameraDemo && ['idle', 'failed'].includes(camera) ? button('Bật nhìn bằng chuột', 'capture', 'camera-key', 'mouse') : ''
  return `<div class="hud" ${inert ? 'inert' : ''}>
    <div class="profile plate">${portrait('seed')}<div><strong>Bin</strong><small>Cấp 1</small></div></div>
    <h1 class="placard">Quảng trường</h1>
    <div class="right"><div class="pocket plate"><div class="points"><span>${icon('star')} Sao 0</span><span>${icon('seed')} Điểm xanh 0</span></div>
      <div class="items">${inventory.map(([glyph, name]) => `<span>${icon(glyph)} ${name} <b>0</b></span>`).join('')}</div></div>
      <div class="tools" aria-label="Công cụ">
        ${button('Bản đồ', 'map', '', 'map', `aria-pressed="${mapVisible}"`)}${button('Túi đồ', 'bag', '', 'bag')}${button('Cài đặt', 'settings', '', 'gear')}${button('Tạm dừng', 'pause', '', 'pause')}
      </div></div>
    ${mapVisible ? map() : ''}
    ${showPrompt ? '' : `<aside class="guide plate">${icon('carrot')} <span>Chào mừng em đến làng Ecocrayon!</span></aside>`}
    <div class="lower">
      ${showPrompt ? '<div class="prompt plate" role="status"><kbd>E</kbd> Vào lớp học</div>' : ''}
      <p class="objective plate">${icon('book')} Khám phá làng Ecocrayon</p>
      <div class="controls plate" aria-label="Cách điều khiển">
        <span>Đi <kbd>WASD</kbd> / <kbd>↑ ← ↓ →</kbd></span><span>Chạy <kbd>Shift</kbd></span>
        <span>Tương tác <kbd>E</kbd></span>
        ${!cameraDemo || camera === 'idle' ? `<span>${icon('mouse')} Kéo để nhìn</span>` : ''}
        ${status}${capture}
      </div>
    </div>
  </div>`
}

function dialog(title, content, cls = '') {
  return `${hud(false, false, true)}<div class="scrim"><section class="dialog ${cls}" aria-labelledby="panel-title" role="dialog">
    <h2 id="panel-title">${title}</h2>${content}</section></div>`
}

const tabs = [['look', 'Cách nhìn'], ['sound', 'Âm thanh'], ['game', 'Trò chơi']]
function settings() {
  const panels = {
    look: `<fieldset><legend>Chọn cách nhìn quanh</legend><div class="card-row">
      <label class="radio"><span><input type="radio" name="mode" value="drag" ${drag ? 'checked' : ''}> ${icon('mouse')} <strong>Kéo chuột</strong></span><small>Giữ và kéo để nhìn quanh.</small></label>
      <label class="radio"><span><input type="radio" name="mode" value="free" ${drag ? '' : 'checked'}> ${icon('compass')} <strong>Nhìn bằng chuột</strong></span><small>Bật khi em muốn nhìn quanh.</small></label></div></fieldset>
      <label class="range"><span class="row">Độ nhạy chuột <output>1.0×</output></span><input aria-label="Độ nhạy chuột" type="range" min="0.5" max="2" step="0.1" value="1"></label>`,
    sound: `<label class="toggle"><strong>Tắt âm thanh</strong><input type="checkbox"></label>
      <label class="range"><span class="row">Âm lượng <output>100%</output></span><input aria-label="Âm lượng" type="range" min="0" max="1" step="0.05" value="1"></label>`,
    game: `<label class="toggle"><strong>Giảm chuyển động</strong><input type="checkbox"></label>
      ${confirming ? `<p style="color:var(--danger)">Xóa tiến độ và bắt đầu lại từ quảng trường?</p><div class="row">${button('Hủy', 'cancel-reset')}${button('Xác nhận', 'close', 'primary')}</div>` : `<div class="footer">${button('Bắt đầu lại', 'reset')}</div>`}`,
  }
  return dialog('Cài đặt', `<div class="tabs" role="tablist" aria-label="Nhóm cài đặt">
    ${tabs.map(([key, label]) => `<button type="button" id="tab-${key}" data-tab="${key}" role="tab" aria-controls="pane-${key}" aria-selected="${key === tab}" tabindex="${key === tab ? 0 : -1}">${label}</button>`).join('')}</div>
    ${tabs.map(([key]) => `<div class="tab-body" id="pane-${key}" role="tabpanel" aria-labelledby="tab-${key}" ${key === tab ? '' : 'hidden'}>${panels[key]}</div>`).join('')}
    <div class="footer">${button('Đóng', 'close', 'primary')}</div>`)
}

const renderers = {
  hud: () => hud(false, true),
  camera: () => hud(true),
  settings,
  bag: () => dialog('Túi đồ', `<h3>Vật phẩm</h3><div class="slots">${inventory.map(([glyph, name]) => `<div class="slot">${icon(glyph)}<strong>${name}</strong><b>0</b></div>`).join('')}</div>
    <div class="empty"><h3>Huy hiệu</h3><p>Chưa có huy hiệu.</p></div><div class="empty"><h3>Tranh đã lưu</h3><p>Chưa có tranh.</p></div>
    <div class="footer">${button('Đóng', 'close', 'primary')}</div>`),
  school: () => dialog('Lớp học', `<div class="stamp">${icon('book')}</div><p>Lớp học đang được chuẩn bị.</p><div class="footer">${button('Quay lại làng', 'close', 'primary', 'arrow')}</div>`, 'compact'),
  pause: () => dialog('Tạm dừng', `<div class="stamp">${icon('pause')}</div><div class="footer">${button('Chơi tiếp', 'close', 'primary', 'arrow')}</div>`, 'compact'),
  start: () => `<section class="cover"><div class="seal">${icon('crayon')} Một làng nhỏ, nhiều sắc màu</div>
    <h1>Ecocrayon <span>World</span></h1><p>Khám phá làng bút màu từ thiên nhiên!</p>${button('Bắt đầu', 'avatar', 'primary', 'arrow')}
    <div class="cover-footnote" aria-hidden="true">${icon('seed')}${icon('carrot')}${icon('crayon')}</div></section>`,
  avatar: () => `<div class="scrim"><section class="dialog avatar-form"><h2>Tạo nhân vật</h2><label class="name-input">Tên trong trò chơi <input maxlength="16" aria-describedby="nick"><small id="nick">Dùng biệt danh, tối đa 16 ký tự.</small></label>
    <div class="card-row avatar-grid" role="group" aria-label="Chọn nhân vật">
      ${[['seed', 'Mầm xanh'], ['cloud', 'Mây xanh'], ['sun', 'Mặt trời']].map(([type, name], index) => `<label class="radio"><input type="radio" name="avatar" ${index === 0 ? 'checked' : ''}>${portrait(type)}<strong>${name}</strong></label>`).join('')}
    </div><div class="footer">${button('Quay lại', 'start')}${button('Vào làng', 'hud', 'primary', 'arrow')}</div></section></div>`,
}

function render() {
  stage.innerHTML = renderers[screen]()
  const original = screen === 'camera' && camera === 'locked' ? 'active' : screen === 'camera' ? 'capture' : screen
  baseline.querySelector('img').src = `before/${original}-${document.querySelector('#size').value}.png`
  baseline.hidden = view === 'after'
  stage.hidden = view === 'before'
  comparison.classList.toggle('both', view === 'both')
  document.querySelector('#camera-demo').hidden = screen !== 'camera'
  document.querySelector('#camera-state').value = camera
  document.querySelectorAll('[data-screen]').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.screen === screen)))
  document.querySelectorAll('[data-view]').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.view === view)))
}

function openScreen(next) {
  if (['hud', 'camera'].includes(screen)) returnScreen = screen
  if (screen === 'camera' && next !== 'camera') camera = 'idle'
  screen = next
}

function selectTab(key) {
  tab = key
  for (const [id] of tabs) {
    const trigger = document.querySelector(`#tab-${id}`)
    trigger.setAttribute('aria-selected', String(id === key))
    trigger.tabIndex = id === key ? 0 : -1
    document.querySelector(`#pane-${id}`).hidden = id !== key
  }
  document.querySelector(`#tab-${key}`).focus()
}

document.body.classList.toggle('presentation', params.get('presentation') === '1')
document.addEventListener('click', (event) => {
  const control = event.target.closest('button')
  if (!control) return
  const { screen: next, view: display, tab: section, action } = control.dataset
  if (section) return selectTab(section)
  if (next) openScreen(next)
  else if (display) view = display
  else if (action === 'capture') camera = 'locked'
  else if (action === 'map') mapVisible = !mapVisible
  else if (action === 'reset') confirming = true
  else if (action === 'cancel-reset') confirming = false
  else if (action === 'close') { openScreen(returnScreen); confirming = false }
  else if (screens.includes(action)) openScreen(action)
  else return
  render()
  if (action === 'map') stage.querySelector('[data-action="map"]').focus()
})
document.addEventListener('keydown', (event) => {
  if (event.target.matches('[role=tab]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    event.preventDefault()
    const index = tabs.findIndex(([key]) => key === tab)
    const offset = event.key === 'ArrowLeft' ? -1 : 1
    selectTab((event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs[(index + tabs.length + offset) % tabs.length])[0])
  }
  if (event.key !== 'Escape' || event.repeat || view === 'before') return
  if (screen === 'camera' && ['locked', 'pending'].includes(camera)) camera = 'idle'
  else if (['settings', 'school', 'bag', 'pause'].includes(screen)) openScreen(returnScreen)
  else if (['hud', 'camera'].includes(screen)) openScreen('pause')
  else return
  render()
})
document.addEventListener('input', (event) => {
  if (!event.target.matches('input[type=range]')) return
  const range = event.target
  range.closest('label').querySelector('output').value = range.max === '2'
    ? `${Number(range.value).toFixed(1)}×` : `${Math.round(Number(range.value) * 100)}%`
})
document.addEventListener('change', (event) => {
  if (event.target.id === 'size') render()
  if (event.target.id === 'camera-state') { camera = event.target.value; render() }
  if (event.target.name === 'mode') drag = event.target.value === 'drag'
})
render()
