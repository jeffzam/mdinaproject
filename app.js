'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const iconPaths = {
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2M12 2v2m0 16v2M2 12h2m16 0h2"/>',
  home:'<path d="m3 11 9-8 9 8v9H3z M9 20v-6h6v6"/>',
  line:'<path d="M3 13h18M4 10v6m4-8v10m4-8v6m4-8v10m4-8v6"/>',
  order:'<path d="M10 6h10m-10 6h8m-8 6h6M5 4v15m-2-2 2 2 2-2"/>',
  ruler:'<path d="m3 16 13-13 5 5L8 21z M7 12l2 2m1-5 2 2m1-5 2 2"/>',
  calc:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8m-8 5h1m6 0h1m-8 4h1m6 0h1m-8 4h1m6 0h1"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m14 14 6 6"/>',
  scale:'<path d="M12 3v17m-5 1h10M4 7h16M4 7l-3 7h6z m16 0-3 7h6z"/>',
  pin:'<path d="M19 9c0 5-7 11-7 11S5 14 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2"/>',
  book:'<path d="M5 3h14v18H5z M8 3v18m3-13h5m-5 4h5"/>',
  flag:'<path d="M5 21V3c6-4 8 4 14 0v11c-6 4-8-4-14 0"/>',
  teacher:'<path d="m2 8 10-5 10 5-10 5z M6 10v6c4 3 8 3 12 0v-6m4-2v7"/>',
  expand:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M10 3h4l1 3 3 1 3 3v4l-3 1-1 3-3 3h-4l-1-3-3-1-3-3v-4l3-1 1-3z"/>',
  play:'<path d="m8 4 12 8-12 8z"/>',
  arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  flip:'<path d="M20 7H6m4-4L6 7l4 4M4 17h14m-4-4 4 4-4 4"/>',
  spark:'<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10C8 12 12 8 12 2Z"/>',
  check:'<path d="m5 12 4 4L19 6"/>'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + iconPaths[name] + '</svg>';
let storage = true;
let saved = {};
try { saved = JSON.parse(localStorage.getItem('mdina-investigator-v1') || '{}') || {}; } catch { storage = false; }
const state = Object.assign({ complete: {}, notes: {}, answers: {}, evidence: {}, attempts: [], settings: {}, order: null, extras: [], scaleSeen: [], challenge: 0 }, saved);
function persist() {
  try { localStorage.setItem('mdina-investigator-v1', JSON.stringify(state)); }
  catch { storage = false; }
}
const main = $('#content');
const dialog = $('#dialog');
const opening = $('#opening');
const titles = {home:'Mission Control', lab:'Timeline Laboratory', notebook:'Investigator Notebook', final:'Final Assessment', teacher:'Teacher Mode'};
missions.forEach((mission, index) => { titles['m' + (index + 1)] = mission[0]; });
let page = 'home';
let lab = { mode: 'overview', span: 500, start: 1500, scale: 5 };
let introTimer;
let drag;
let introPaused = false;
let chartId = 0;
const button = (label, action, attrs = '') => '<button data-action="' + action + '" ' + attrs + '>' + label + '</button>';
const navigate = (label, target, attrs = '') => '<button data-page="' + target + '" ' + attrs + '>' + label + '</button>';
function source(key, { label = sources[key][0], pdfPage } = {}) {
  const href = sources[key][1] + (pdfPage ? '#page=' + pdfPage : '');
  return '<a target="_blank" rel="noopener" href="' + esc(href) + '">' + esc(label) + '</a>';
}
const note = (key, label) => '<label class="field">' + label + '<textarea data-note="' + key + '">' + esc(state.notes[key]) + '</textarea><span class="print-only note-print">' + esc(state.notes[key]) + '</span></label>';
const scene = (group, index, extra = '') => '<span aria-hidden="true" class="scene ' + group + '-scene ' + group + '-' + index + ' ' + extra + '"></span>';
const heading = (section, title, copy, art = '') => '<header class="page-head' + (art ? ' illustrated-head' : '') + '"><div class="head-copy"><div class="eyebrow">' + section + '</div><h1>' + title + '</h1><p>' + copy + '</p></div>' + art + '</header>';
const clueText = [
  'Start with the periods. For two four-digit years, compare from the left until you find different digits.',
  'Mark 1500 as zero centimetres. How many five-year steps fit between 1500 and your event?',
  'A year is a position. The gap is how far you travel from one position to the other.',
  'On a fair timeline, matching spaces must stand for matching numbers of years.',
  'Ask how many groups of 5, 10 or 20 years fit into 500 years.',
  'Compare the two distances. The closer date is the one you can reach in fewer years.'
];
function clueCard(index, title, clue) {
  const label = 'clue-' + index;
  return '<div class="clue-card"><button class="clue-toggle" type="button" data-action="flip-card" aria-expanded="false" aria-controls="' + label + '">' +
    scene(index === 6 ? 'history' : 'mission', index === 6 ? 7 : index) +
    '<span class="clue-label"><strong>' + title + '</strong><span>Flip to reveal a clue</span></span>' + icon('flip') + '</button>' +
    '<div class="card-back" id="' + label + '" hidden><p>' + clue + '</p></div></div>';
}
const panel = content => '<section class="panel">' + content + '</section>';
const feedback = id => '<div class="feedback" id="' + id + '" role="status"></div>';
const objectives = count => count + ' of 6 missions complete';
const completed = () => missions.filter((_, i) => state.complete['m' + (i + 1)]).length;
function nav() {
  const item = (id, symbol, label, active = id === page) => navigate(icon(symbol) + label, id, active ? 'aria-current="page"' : '');
  $('#nav').innerHTML = item('home', 'home', 'Missions', page === 'home' || /^m[1-6]$/.test(page)) +
    item('lab', 'line', 'Timeline') + item('notebook', 'book', 'Notebook') + item('final', 'flag', 'Final');
  const route = $('.mission-route');
  if (route) route.innerHTML = missionRoute();
}
function missionRoute() {
  return missions.map(([title, , symbol], i) => {
    const id = 'm' + (i + 1);
    const number = i + 1;
    return navigate(icon(state.complete[id] ? 'check' : symbol) + '<span>' + number + '</span>', id,
      'class="theme-' + number + '" aria-label="Mission ' + number + ': ' + title + (state.complete[id] ? ' (complete)' : '') + '"' +
      (page === id ? ' aria-current="page"' : ''));
  }).join('');
}
function home() {
  const count = completed();
  const next = missions.findIndex((_, i) => !state.complete['m' + (i + 1)]);
  return '<section class="hero"><div class="hero-copy"><div class="eyebrow">' + icon('spark') + ' A maths adventure for Year 5</div><h1>The Mdina<br><em>Time Machine</em></h1><p>The timeline is scrambled! Travel through Mdina’s past and use maths to put it right.</p><div class="actions">' +
    (count ? navigate(icon('play') + ' Continue investigation', next < 0 ? 'final' : 'm' + (next + 1), 'class="primary"') : button(icon('play') + ' Start investigation', 'intro', 'class="primary"')) +
    navigate(icon('line') + ' Explore timeline', 'lab', 'class="secondary"') +
    '</div></div><div class="hero-picture"><img src="assets/adventure.webp" alt="Two young investigators stand beside a glowing time portal outside a storybook Mdina." fetchpriority="high"><span class="fiction">Storybook illustration</span></div></section>' +
    '<div class="progress"><span class="progress-icon">' + icon('clock') + '</span><div><strong>Repair the time machine</strong><span>' + objectives(count) + '</span></div>' +
    '<progress aria-label="Machine repair progress" max="6" value="' + count + '"></progress><span class="progress-count" aria-hidden="true">' + count + ' / 6</span></div>' +
    '<section aria-labelledby="mission-heading"><div class="section-title"><span aria-hidden="true">' + icon('spark') + '</span><h2 id="mission-heading">Choose your mission</h2><span aria-hidden="true">' + icon('spark') + '</span></div><div class="cards">' +
    missions.map(([title, copy, symbol, skill], i) => navigate(
      '<span class="tile-illustration">' + scene('mission', i) + '<span class="mission-tag">' +
      (state.complete['m' + (i + 1)] ? '✓ Complete' : 'Mission ' + (i + 1)) + '</span></span>' +
      '<span class="tile-copy"><small>' + skill + '</small><strong>' + title + '</strong><span class="tile-description">' + copy + '</span></span><span class="tile-arrow">' + icon('arrow') + '</span>',
      'm' + (i + 1), 'class="mission-card theme-' + (i + 1) + '"')).join('') +
    '</div></section>';
}
function render(focus = false) {
  chartId = 0;
  nav();
  const screens = {home, lab: laboratory, notebook, final: finale, teacher};
  const renderPage = screens[page] || [ordering, physical, calculator, museum, scaling, missing][Number(page.slice(1)) - 1];
  main.dataset.screen = page;
  main.innerHTML = (storage ? '' : '<p class="storage-notice">Progress lasts for this session. Export your work to keep it.</p>') + renderPage();
  if (focus) { window.scrollTo(0, 0); main.focus({preventScroll:true}); }
}
function go(target) {
  if (!Object.hasOwn(titles, target)) return;
  if (opening.open && target !== 'home') opening.close();
  if (dialog.open) dialog.close();
  page = target;
  if (location.hash !== (target === 'home' ? '#home' : '#' + target)) location.hash = target;
  render(true);
}
function startOpening() {
  const video = $('#opening-video');
  const controls = $('.opening-controls', opening);
  const play = $('#opening-play');
  const sound = $('#opening-sound');
  const skip = $('#opening-skip');
  const enter = $('#opening-enter');
  opening.dataset.phase = 'video';

  function showTitle() {
    if (!opening.open || opening.dataset.phase === 'title') return;
    opening.dataset.phase = 'title';
    video.pause();
    controls.hidden = true;
    opening.setAttribute('aria-labelledby', 'opening-title');
    enter.hidden = false;
    enter.focus();
  }

  function playVideo() {
    video.play().catch(error => {
      if (error.name === 'NotSupportedError') showTitle();
      // When autoplay is blocked, the Play video button is still available.
    });
  }

  video.addEventListener('playing', () => { play.textContent = 'Pause video'; });
  video.addEventListener('pause', () => { play.textContent = 'Play video'; });
  video.addEventListener('ended', showTitle);
  video.addEventListener('error', showTitle);
  play.addEventListener('click', () => { if (video.paused) playVideo(); else video.pause(); });
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    sound.textContent = video.muted ? 'Unmute' : 'Mute';
  });
  skip.addEventListener('click', showTitle);
  enter.addEventListener('click', () => opening.close());
  opening.addEventListener('cancel', event => {
    event.preventDefault();
    if (opening.dataset.phase === 'title') opening.close();
    else showTitle();
  });
  opening.addEventListener('close', () => {
    video.pause();
    main.focus({preventScroll:true});
  });

  video.poster = 'assets/opening-poster.webp';
  video.src = 'assets/opening.mp4';
  opening.showModal();
  if (state.settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    play.focus();
  } else {
    skip.focus();
    playVideo();
  }
}
function openDialog(html) {
  $('#dialog-body').innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
function portal(index) {
  const event = events[index];
  openDialog('<figure class="portal-picture">' + scene('history', index) + '<figcaption>Storybook illustration</figcaption></figure><div class="eyebrow">' + event.date + '</div><h2 id="dialog-title">' + event.title + '</h2><p lang="mt">' + event.mt + '</p><p class="muted" style="margin-top:.65rem">Compare historical evidence with what survives in Mdina today. What could a photograph of the site tell you? What would you still need to find out?</p><div class="actions">' + source(event.source) + button('Isma’ bil-Malti', 'speak', 'data-event="' + index + '"') + button('Record discovery', 'discovery', 'data-event="' + index + '"') + '</div>' + feedback('audio-status'));
}
function intro() {
  introPaused = false;
  clearInterval(introTimer);
  openDialog('<section class="intro"><div class="eyebrow">Fictional research laboratory</div><h2 id="dialog-title">The timeline has malfunctioned</h2><div class="intro-art"><span class="gear" aria-hidden="true">⚙</span></div><time id="flicker">1973 · 1530 · 1693</time><p><strong>ERROR: HISTORICAL TIMELINE CORRUPTED.</strong></p><p id="intro-script">Something has gone wrong with our time machine. Historical events have been placed in the wrong order. We need your mathematical knowledge to repair it.</p><div class="actions">' + button('Pause', 'pause-intro') + button('Replay', 'intro') + button('Listen in English', 'speak') + navigate('Skip to Mission 1', 'm1', 'class="primary"') + '</div>' + feedback('audio-status') + '</section>');
  let frame = 0;
  const displays = ['1973 · 1530 · 1693', '1693 · 1973 · 1530', '1530 · 1973 · 1693'];
  introTimer = setInterval(() => {
    if (!introPaused && !state.settings.reduce && !matchMedia('(prefers-reduced-motion: reduce)').matches) $('#flicker').textContent = displays[++frame % displays.length];
  }, 1100);
}
function settings() {
  openDialog('<h2 id="dialog-title">Accessibility & support</h2><div class="stack"><label><input type="checkbox" data-setting="large" ' + (state.settings.large ? 'checked' : '') + '> Larger text</label><label><input type="checkbox" data-setting="high" ' + (state.settings.high ? 'checked' : '') + '> High contrast</label><label><input type="checkbox" data-setting="reduce" ' + (state.settings.reduce ? 'checked' : '') + '> Reduce motion</label><label class="field">Learning support<select data-setting="support">' + ['Supported', 'Independent', 'Extended'].map(name => '<option ' + ((state.settings.support || 'Independent') === name ? 'selected' : '') + '>' + name + '</option>').join('') + '</select></label></div>');
}
function applySettings() {
  for (const name of ['large', 'high', 'reduce']) document.documentElement.classList.toggle(name, !!state.settings[name]);
}
function hints(guided, extended = '') {
  switch (state.settings.support) {
    case 'Supported': return '<details open><summary>Guided support</summary>' + guided + '</details>';
    case 'Extended': return '<details open><summary>Extend your investigation</summary><p>' + (extended || 'Find a second way to explain your result. Which would convince a museum visitor?') + '</p></details><details><summary>Hint</summary>' + guided + '</details>';
    default: return '<details><summary>Hint</summary>' + guided + '</details>';
  }
}
function ticks(start, end, step) {
  const values = [start];
  for (let year = Math.ceil((start + 1) / step) * step; year < end; year += step) values.push(year);
  if (values.at(-1) !== end) values.push(end);
  return values;
}
function timeline({start = 1500, end = 2000, markers = [], step = 100, segment, width, label = 'Number line', oddTicks} = {}) {
  const position = year => (year - start) / (end - start) * 100;
  const tickMarkup = (oddTicks || ticks(start, end, step)).map(value => {
    const item = typeof value === 'number' ? { year: value, pos: position(value) } : value;
    return '<span class="tick" style="--position:' + item.pos + '%">' + item.year + '</span>';
  }).join('');
  const interval = segment ? '<span class="interval" aria-hidden="true" style="left:' + position(segment[0]) + '%;width:' + (position(segment[1]) - position(segment[0])) + '%"><span class="interval-traveller">' + icon('clock') + '</span></span>' : '';
  const markerMarkup = markers.filter(item => item.year >= start && item.year <= end).map((item, index) => {
    const attributes = item.event === undefined ? '' : ' data-action="portal" data-event="' + item.event + '"';
    const dragAttrs = item.drag ? ' data-drag="' + item.drag + '" aria-label="' + esc(item.label) + '. Current position ' + item.year + '. Use arrow keys or the year input."' : '';
    const klass = 'class="marker' + (index % 2 ? ' low' : '') + '" style="--position:' + position(item.year) + '%"';
    return item.event !== undefined || item.drag ? '<button ' + klass + attributes + dragAttrs + '>' + esc(item.label) + '</button>' : '<span ' + klass + '>' + esc(item.label) + '</span>';
  }).join('');
  return '<div class="line-shell" tabindex="0" aria-label="' + esc(label) + '"><div class="' + (width ? 'scale-rail' : '') + '"' + (width ? ' style="--width:' + width + '%;min-width:' + width * 5 + 'px"' : '') + '><div class="track" data-chart="' + (++chartId) + '" data-start="' + start + '" data-end="' + end + '">' + interval + tickMarkup + markerMarkup + '</div></div></div>';
}
const dated = () => events.flatMap((e, i) => e.year ? [{year:e.year,label:e.date,event:i}] : []);
const yearInput = (name, label, min, max, fallback = '') => '<label class="field">' + label + '<input required type="number" step="1" min="' + min + '" max="' + max + '" name="' + name + '" value="' + esc(fallback) + '"></label>';
const input = (name, label, value = '', type = 'text', attrs = '') => '<label class="field">' + label + '<input required name="' + name + '" type="' + type + '" value="' + esc(value) + '" ' + attrs + '></label>';
const select = (name, label, options, value) => '<label class="field">' + label + '<select required name="' + name + '"><option value="">Choose…</option>' + options.map(([key, text]) => '<option value="' + esc(key) + '" ' + (String(value) === String(key) ? 'selected' : '') + '>' + text + '</option>').join('') + '</select></label>';
const form = (id, contents, label = 'Check my work') => '<form data-form="' + id + '">' + contents + '<div class="actions"><button class="primary" type="submit">' + label + '</button></div>' + feedback('fb-' + id) + '</form>';
function labMarkers() { return [...dated(), ...state.extras.map(year => ({year,label:year + ' · hypothesis'}))]; }
function laboratory() {
  const years = lab.span === 500 ? 100 : lab.span === 250 ? 50 : 25;
  return heading('Investigation tools', 'Timeline Laboratory', 'Explore Mdina’s history, then investigate the distances between dates.', scene('history', 6)) +
    panel('<div class="actions">' + button('Historical overview', 'lab-mode', 'data-value="overview" aria-pressed="' + (lab.mode === 'overview') + '"') +
    button('Mathematical laboratory', 'lab-mode', 'data-value="math" aria-pressed="' + (lab.mode === 'math') + '"') + '</div>' +
    (lab.mode === 'overview' ? '<div class="bands">' + events.map((e, i) => button(scene('history', i) + '<span class="band-copy"><small>' + e.date + '</small><strong>' + e.title + '</strong></span>', 'portal', 'data-event="' + i + '" class="' + (e.year ? '' : 'period') + '"')).join('') + '</div><p class="muted">Earlier → later. Shaded cards indicate periods or the present. The overview shows sequence.</p>' :
    '<div class="actions">' + button('← Earlier', 'pan', 'data-value="-1" ' + (lab.start <= 1500 ? 'disabled' : '')) + button('Later →', 'pan', 'data-value="1" ' + (lab.start + lab.span >= 2000 ? 'disabled' : '')) +
    button('Zoom in', 'zoom', 'data-value="0.5" ' + (lab.span <= 125 ? 'disabled' : '')) + button('Zoom out', 'zoom', 'data-value="2" ' + (lab.span >= 500 ? 'disabled' : '')) +
    '<label>Scale <select data-lab-scale aria-label="Scale">' + [5,10,20].map(s => '<option value="' + s + '" ' + (lab.scale === s ? 'selected' : '') + '>1 cm = ' + s + ' years</option>').join('') + '</select></label></div>' +
    timeline({start:lab.start,end:lab.start+lab.span,step:years,markers:labMarkers(),width:Math.min(100, 100*5/lab.scale),label:'Scaled laboratory number line'}) +
    '<p class="muted">Viewing ' + lab.start + '–' + (lab.start+lab.span) + '. Screen lengths are models. Use the centimetre values to measure on paper.</p>')) +
    (lab.mode === 'math' ? panel('<h2>Measure an interval</h2>' + form('measure', '<div class="fields">' + yearInput('earlier','Earlier year',1500,2000,1530) + yearInput('later','Later year',1500,2000,1693) + '</div>', 'Measure interval') + '<div id="measurement"></div><h2 style="margin-top:1rem">Insert a hypothetical year</h2>' + form('insert', yearInput('year','Year',1500,2000), 'Add year') + (state.extras.length ? '<div class="actions">' + button('Clear hypothetical years', 'clear-extras') + '</div>' : '') + note('lab', 'What did your timeline show?')) : '');
}
function outcomeList(keys) {
  return '<ul class="outcome-list">' + keys.map(key => {
    const outcome = learningOutcomes[key];
    const label = outcome.subject + ' ' + outcome.code;
    return '<li>' + source(outcome.source, { label, pdfPage: outcome.page }) + ' · ' + esc(outcome.skill) + '</li>';
  }).join('') + '</ul>';
}
function alignmentContent({ objectives, evidence, followUp }) {
  return outcomeList(objectives) + '<p><strong>Evidence from this activity</strong> ' + esc(evidence) + '</p>' +
    (followUp ? '<div class="outcome-follow-up"><h4>Optional classroom follow-up</h4>' + outcomeList(followUp.objectives) +
      '<p>' + esc(followUp.task) + '</p>' +
      (followUp.promptMt ? '<p lang="mt">' + esc(followUp.promptMt) + '</p>' : '') + '</div>' : '');
}
function missionOutcomes(alignment) {
  return '<details class="mission-outcomes no-print"><summary>Learning outcomes</summary>' + alignmentContent(alignment) + '</details>';
}
function mission(index, content) {
  const [title, description] = missions[index - 1];
  return '<div class="mission-page theme-' + index + '"><nav class="mission-route no-print" aria-label="Repair missions">' + missionRoute() + '</nav>' +
    heading('Mission ' + index + ' of 6', title, description, scene('mission', index - 1)) + missionOutcomes(missionAlignment[index - 1]) +
    clueCard(index - 1, index === 6 ? 'Mystery envelope' : 'Investigator’s clue', clueText[index - 1]) + content +
    '<div class="actions mission-next no-print">' + navigate('← All missions', 'home') +
    navigate(index === 6 ? 'Final challenge →' : 'Next mission →', index === 6 ? 'final' : 'm' + (index + 1), 'class="primary"') + '</div></div>';
}
function ordering() {
  if (!state.order) {
    state.order = events.map((_, i) => i);
    for (let i = state.order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.order[i], state.order[j]] = [state.order[j], state.order[i]];
    }
    if (state.order.every((value, i) => value === i)) state.order.reverse();
    persist();
  }
  return mission(1, panel('<h2>Arrange the evidence</h2><p>Drag a grip or use the arrows to put the cards in order, earliest first. Flip a card to read its history.</p><ol class="sort-list">' +
    state.order.map((id, i) => '<li class="sort-row" data-sort="' + id + '"><div class="sort-face">' +
      button(scene('history', id) + '<span class="sort-heading"><span class="date">' + events[id].date + '</span><strong>' + events[id].title + '</strong></span>' + icon('flip'), 'flip-card', 'class="event-flip" aria-expanded="false" aria-controls="event-back-' + id + '"') +
      '<span class="drag-handle" aria-hidden="true">⠿</span><div class="order-controls">' +
      button('↑', 'reorder', 'data-event="' + id + '" data-value="-1" aria-label="Move ' + events[id].title + ' earlier" ' + (i === 0 ? 'disabled' : '')) +
      button('↓', 'reorder', 'data-event="' + id + '" data-value="1" aria-label="Move ' + events[id].title + ' later" ' + (i === events.length - 1 ? 'disabled' : '')) +
      '</div></div><div class="card-back" id="event-back-' + id + '" hidden><p lang="mt">' + events[id].mt + '</p>' +
      button('Explore this event', 'portal', 'data-event="' + id + '"') + '</div></li>').join('') +
    '</ol>' + hints('<p>Compare the thousands, then the hundreds, tens and units. How do you know which of 1530 and 1693 comes first?</p><table><tr><th>Thousands</th><th>Hundreds</th><th>Tens</th><th>Units</th></tr><tr><td>1</td><td>5</td><td>3</td><td>0</td></tr><tr><td>1</td><td>6</td><td>9</td><td>3</td></tr></table>') +
    form('m1', note('m1', 'Which comes first? Which is most recent? Explain your ordering strategy and how a period differs from a year.'))));
}
const years = [1530, 1693, 1973];
function stringTimeline(revealed = false) {
  const pegs = revealed ? years.map((year, i) => '<span class="peg-card" style="--at:' + ((year - 1500) / 5) + '%;--delay:' + (i * 110) + 'ms">' +
    scene('history', events.findIndex(event => event.year === year)) + '<strong>' + year + '</strong></span>').join('') : '';
  return '<div class="string-model" aria-hidden="true"><div class="string-line">' + pegs + '</div><div class="string-ends"><strong>1500</strong><strong>2000</strong></div></div>';
}
function physical() {
  const values = state.answers.m2 || {};
  return mission(2, panel('<h2>Make a 500-year timeline</h2><p>Gather one metre of string, pegs, a ruler or measuring tape, printed event cards, paper and pencils.</p><ol><li>Stretch the string. Label one end 1500 and the other 2000.</li><li>Predict where to place each card. Record your predictions before measuring.</li><li>Each centimetre represents 5 years. Find the distance from 1500, measure and peg the cards on the string.</li></ol><div class="actions">' + navigate('Printable event cards', 'teacher', 'data-resource="cards"') + '</div>' +
    hints('<p>Subtract 1500 from the year. Divide the number of years by 5 to find the distance in centimetres.</p>') +
    form('m2', note('m2-predictions', 'Where do you predict the three cards will go?') + '<div class="fields">' +
    years.map(year => input('y' + year, year + ' · measured distance (cm)', values['y' + year], 'number', 'min="0" max="100" step="any"')).join('') + '</div>', 'Compare my measurements') + '<div id="physical-model">' + stringTimeline() + '</div>' + note('m2', 'What did your measurements show? Explain any changes you made.')));
}
const intervals = [[1530,1693],[1693,1973],[1530,1973]];
function calculator() {
  return mission(3, intervals.map(([start,end], i) => {
    const values = state.answers['calc' + i] || {};
    const hundreds = Math.floor(start / 100) * 100 + 100;
    const snapshot = year => '<span class="date-snapshot">' + scene('history', events.findIndex(event => event.year === year)) + '<strong>' + year + '</strong></span>';
    return panel('<div class="date-trip" role="group" aria-label="Travel from ' + start + ' to ' + end + '">' + snapshot(start) +
      '<span class="trip-arrow">' + icon('arrow') + '</span>' + snapshot(end) + '</div><h2>How many years passed?</h2>' +
      hints('<p>Number-line jumps. Start at ' + start + ' and jump to ' + hundreds + ', then to ' + end + '.</p><p>Partition each year into thousands, hundreds, tens and units. For column subtraction, line up the digits and exchange where needed.</p>') +
      form('calc' + i, '<div class="fields">' + input('working', 'Subtraction or equivalent addition', values.working, 'text', 'placeholder="later − earlier"') +
      yearInput('answer', 'Elapsed years', 0, 500, values.answer) + '</div>') + '<div id="calc-line-' + i + '"></div>');
  }).join('') + panel('<h2>Compare the gaps</h2><p>Which is longer, the gap before the earthquake or the gap after it? By how many years?</p>' +
    form('m3', '<div class="fields">' + select('longer','Longer interval',[['first','1530 to 1693'],['second','1693 to 1973']],state.answers.m3?.longer) +
    yearInput('difference','Difference in years',0,500,state.answers.m3?.difference) + '</div>' + note('m3', 'How did you compare the intervals?')) + '<div id="comparison"></div>'));
}
const museumCases = [
  { title: 'Unequal time gaps', initial: 1750, target: 1693, years: [1530,1693,1973], odd: [{year:1530,pos:12},{year:1693,pos:50},{year:1973,pos:88}], copy: 'Timeline A gives equal space to the gaps before and after the earthquake.' },
  { title: 'Misplaced museum date', initial: 1900, target: 1973, years: [1530,1693,1973], odd: [{year:1500,pos:0},{year:1600,pos:20},{year:1700,pos:40},{year:1800,pos:60},{year:1900,pos:80},{year:2000,pos:100}], copy: 'Timeline A places the 1973 museum opening at the 1900 tick.' },
  { title: 'Inconsistent labels', initial: 1750, target: 1700, years: [1500,1700,2000], odd: [{year:1500,pos:0},{year:1700,pos:50},{year:2000,pos:100}], copy: 'Timeline A places the 1700 tick halfway between 1500 and 2000.' }
];
let museumCase = 0;
function bars({first, second, labels}) {
  const max = Math.max(first, second);
  return '<div class="bar-compare" role="group" aria-label="Intervals shown on the same scale"><strong>' + labels[0] + ' · ' + first + ' years</strong><div class="bar" style="--width:' + first/max*100 + '%"></div><strong>' + labels[1] + ' · ' + second + ' years</strong><div class="bar" style="--width:' + second/max*100 + '%"></div></div>';
}
function museum() {
  const c = museumCases[museumCase];
  const id = 'museum' + museumCase;
  const values = state.answers[id] || {};
  const mispositioned = c.years.map((year, i) => {
    const initial = museumCase === 0 ? [1560,1750,1940][i] : year === c.target ? c.initial : year;
    return {year:initial,label:year};
  });
  const corrected = c.years.map(year => year === c.target ? {year:Number(values.position ?? c.initial),label:year,drag:'position'} : {year,label:year});
  return mission(4, panel('<h2>' + c.title + '</h2><p>' + c.copy + '</p><div class="actions">' + museumCases.map((item, i) => button(item.title, 'museum-case', 'data-value="' + i + '" aria-pressed="' + (i === museumCase) + '"')).join('') + '</div><div class="split exhibit-split"><div class="exhibit"><h3>Timeline A · Museum display</h3>' +
    timeline({markers:mispositioned,oddTicks:c.odd,label:'Misleading museum timeline'}) + '</div><div class="exhibit"><h3>Timeline B · Equal years per division</h3>' +
    timeline({markers:c.years.map(year => ({year,label:year})),label:'Proportional timeline'}) + '</div></div><h3>Repair bench</h3><p>Drag the ' + c.target + ' label to its actual year. You can also use its arrow keys or type the position.</p>' +
    timeline({markers:corrected,label:'Museum repair bench'}) +
    form(id, '<div class="fields">' + select('choice','Which display measures time accurately?',[['a','Timeline A'],['b','Timeline B']],values.choice) +
    yearInput('position','Corrected position',1500,2000,values.position ?? c.initial) +
    select('longer','Which gap is longer?',[['first',c.years[0] + '–' + c.years[1]],['second',c.years[1] + '–' + c.years[2]]],values.longer) +
    '</div>' + note(id, 'Use numbers to explain what’s misleading and how you would fix it.')) + '<div id="museum-correction"></div>'));
}
let missionScale = 5;
function scaling() {
  const values = state.answers.m5 || {};
  return mission(5, panel('<h2>Design for a 50 cm exhibition board</h2><p>Investigate all three scales. Find which one displays 1500–2000 in exactly 50 cm.</p><div class="actions">' +
    [5,10,20].map(s => button('1 cm = ' + s + ' years', 'scale', 'data-value="' + s + '" aria-pressed="' + (missionScale === s) + '"')).join('') + '</div><div id="scale-display">' + scaleDisplay() + '</div>' +
    form('m5', select('scale','Scale that fits exactly',[[5,'1 cm represents 5 years'],[10,'1 cm represents 10 years'],[20,'1 cm represents 20 years']],values.scale) +
    note('m5', 'How do the three lengths compare? Which scale shows small differences most clearly? Explain what happens to the number of elapsed years.'))));
}
function scaleDisplay() {
  return '<div class="board-model" aria-hidden="true"><div class="board-outline">50 cm board</div><div class="board-strip" style="--size:' + 100*5/missionScale + '%">500 years</div></div>' +
    timeline({markers:dated(),width:100*5/missionScale,label:'Scale comparison model'}) + '<p><strong>500 years at this scale measures <span id="scale-length">' + 500/missionScale + '</span> cm.</strong> The dates stay in the same order.</p>';
}
const mysteryYears = [1800, 1850, 1833];
function missing() {
  const year = mysteryYears[state.challenge];
  const id = 'missing' + state.challenge;
  const values = state.answers[id] || {};
  const placed = Number(values.position ?? 1833);
  return mission(6, panel('<h2>Case file · ' + year + '</h2><p>This is a hypothetical year for a mathematics exercise. Place it between 1693 and 1973, then compare the two gaps.</p><div class="actions">' + mysteryYears.map((value, i) => button('Case ' + (i + 1), 'mystery', 'data-value="' + i + '" aria-pressed="' + (i === state.challenge) + '"')).join('') + '</div>' +
    timeline({start:1693,end:1973,step:50,markers:[{year:1693,label:1693},{year:placed,label:year,drag:'position'},{year:1973,label:1973}],label:'Hypothetical year placement'}) +
    form(id, '<div class="fields">' + yearInput('position','Position of the mystery card',1693,1973,placed) +
    yearInput('after','Years after 1693',0,280,values.after) + yearInput('before','Years before 1973',0,280,values.before) +
    select('closer','Which date is closer?',[['early','1693'],['late','1973'],['equal','Equally close']],values.closer) + '</div>' +
    note(id, 'How do your two gaps show which date is closer? What evidence would you need before treating the mystery card as history?')) + '<div id="mystery-line"></div>'));
}
function finale() {
  const values = state.answers.final || {};
  return heading('Final challenge', 'The Mdina Museum Needs Your Help', 'Design a display that a visitor can read accurately.', scene('history', 7)) +
    missionOutcomes(finalAlignment) +
    clueCard(6, 'The curator’s note', 'Compare both gaps in years before you decide whether the middle marker belongs halfway along. Use the same scale for both gaps.') +
    panel('<h2>A new exhibition brief</h2><p>The board is 40 cm wide. It must cover 1600–2000. Put the 1693 earthquake and the 1973 museum opening on it. Use 1750 as a clearly labelled hypothetical checkpoint.</p><p><strong>Museum claim:</strong> “1750 sits halfway between 1693 and 1973 because the three labels are equally spaced.”</p><p><strong>Unfinished calculation:</strong> 1973 − 1750 = ___ years.</p><div class="split exhibit-split"><div class="exhibit"><h3>Draft A · Evenly spaced cards</h3>' +
    timeline({start:1600,markers:[{year:1680,label:1693},{year:1800,label:1750},{year:1920,label:1973}],label:'Evenly spaced draft'}) +
    '</div><div class="exhibit"><h3>Draft B · Check the position</h3>' +
    timeline({start:1600,markers:[{year:1693,label:1693},{year:Number(values.position ?? 1833),label:1750,drag:'position'},{year:1973,label:1973}],label:'Repair the draft'}) + '</div></div>' +
    form('final','<div class="fields">' + select('scale','Scale to fit exactly',[[5,'1 cm = 5 years'],[10,'1 cm = 10 years'],[20,'1 cm = 20 years']],values.scale) +
    yearInput('first','Years from 1693 to 1750',0,400,values.first) + yearInput('second','Years from 1750 to 1973',0,400,values.second) +
    yearInput('position','Corrected year position of the 1750 card',1600,2000,values.position ?? 1833) + '</div>' +
    note('final-error','What error did the museum make? Use both gaps as evidence.') +
    note('final-scale','How does your scale fit? How far from 1600 should the 1750 card go in centimetres?') +
    note('final-prevent','How could the museum check future displays before opening?'), 'Submit assessment') + '<div id="final-diagram"></div>') +
    panel('<h2>Reflect on your investigation</h2>' + note('reflection-0',reflections[0]) + navigate('Open the notebook', 'notebook'));
}
function notebookContent() {
  const format = (key, value) => esc(key.replaceAll('-', ' ')) + ': ' + esc(value);
  const records = Object.entries(state.answers).map(([key, answer]) => '<li><strong>' + esc(titles[key] || key) + '</strong> · ' + Object.entries(answer).map(([k,v]) => format(k,v)).join(' · ') + '</li>').join('');
  const notes = Object.entries(state.notes).filter(([key, value]) => value.trim() && !key.startsWith('reflection-')).map(([key,value]) => '<li><strong>' + esc(titles[key] || key) + '</strong> · ' + esc(value) + '</li>').join('');
  const evidence = state.attempts.map(({id,ok,message}) => '<li>' + esc(titles[id] || id) + ' · ' +
    (ok ? 'Checked' : 'Review') + ' · ' + esc(message) + '</li>').join('');
  return '<h3>Historical discoveries and explanations</h3>' + (notes ? '<ul>' + notes + '</ul>' : '<p>Your portal discoveries and mission notes will appear here.</p>') +
    '<h3>Calculations and predictions</h3>' + (records ? '<ul>' + records + '</ul>' : '<p>Your submitted answers will appear here.</p>') +
    '<h3>Corrections and evidence</h3>' + (evidence ? '<ul>' + evidence + '</ul>' : '<p>Your result feedback will appear here.</p>');
}
function notebook() {
  return heading('Your evidence', 'Time Investigator Notebook', 'Review your evidence and reflect on how your thinking changed.', scene('mission', 0)) +
    panel('<div class="actions no-print">' + button('Print notebook', 'print') + button('Download notebook', 'export-notes') + button('Download timeline diagram', 'export-line') + '</div>' + notebookContent() +
    '<h3>Timeline diagram · 1500–2000</h3>' + timeline({markers:labMarkers()}) + '<h3>Reflection</h3>' + reflections.map((q,i) => note('reflection-' + i,q)).join('') +
    select('self','How independently could you explain your timeline?', [['with-help','I can explain it with help'],['some','I can explain some of it'],['independent','I can explain it independently']], state.notes.self).replace('<select required name="self">','<select data-note="self">'));
}
const resourceLabels = {guide:'Teacher guide',outcomes:'Learning outcomes',cards:'Event cards',worksheets:'Pupil worksheets',answers:'Answer keys',rubric:'Assessment rubric',sources:'Sources and licensing'};
let resource = 'guide';
function teacher() {
  return heading('Classroom resources', 'Teacher Mode', 'A 45-minute Year 5 session with optional investigations and printable materials.') +
    '<div class="actions no-print" style="margin-bottom:1rem">' + Object.entries(resourceLabels).map(([key,label]) => button(label,'resource','data-value="' + key + '" aria-pressed="' + (resource === key) + '"')).join('') + button('Print this resource','print') + '</div>' +
    panel('<h2>' + resourceLabels[resource] + '</h2>' + resources[resource]());
}
const resources = {
  guide: () => '<p><strong>Inquiry:</strong> How can mathematics help us understand the history of Mdina?</p><p>Ask pupils to think first, discuss in pairs, test their thinking on a line and revise their explanation using evidence. Use the final assessment individually.</p><div class="table-wrap"><table><thead><tr><th>Minutes</th><th>Activity</th><th>Evidence to listen for</th></tr></thead><tbody><tr><td>0–5</td><td>Introduction and historical ordering</td><td>Compare place values and distinguish a period from a year.</td></tr><tr><td>5–12</td><td>Model a number line using the laboratory</td><td>Same visual distance represents the same number of years.</td></tr><tr><td>12–22</td><td>Build the physical timeline</td><td>Explain how centimetres were measured from 1500.</td></tr><tr><td>22–30</td><td>Calculate intervals in the time calculator</td><td>Justify subtraction or jumps with an equation.</td></tr><tr><td>30–38</td><td>Investigate the museum’s error</td><td>Compare numerical gaps with visual spacing.</td></tr><tr><td>38–45</td><td>Individual assessment and reflection</td><td>Transfer consistent scale to a 40 cm board.</td></tr></tbody></table></div><p><strong>Physical activity:</strong> Give each group a metre of string, ruler or tape, pegs, printed dated cards, paper and pencils. Label the ends 1500 and 2000. Ask pupils to predict, calculate, measure, peg and compare. Invite groups to explain how rounding to the nearest centimetre changes their measurements.</p><p><strong>Extensions:</strong> Historical portals, alternative museum cases, scale changes and hypothetical dates. In settings, pupils can choose Guided support through the Supported option, Independent practice or Extended challenges.</p><p>Use <strong>Learning outcomes</strong> in Teacher Mode to see each mission’s curriculum links, assessment evidence and optional classroom follow-ups.</p>',
  outcomes: () => '<p>These links open the official Year 5 outcomes. The descriptions identify the skills pupils practise within each outcome, using dates, historical intervals and scaled timelines.</p>' +
    '<div class="outcome-overview">' + missionAlignment.map((alignment, index) =>
      '<section class="outcome-row"><h3>Mission ' + (index + 1) + ' · ' + esc(missions[index][0]) + '</h3>' + alignmentContent(alignment) + '</section>').join('') +
    '<section class="outcome-row"><h3>Final challenge · The Mdina Museum Needs Your Help</h3>' + alignmentContent(finalAlignment) + '</section></div>',
  cards: () => events.map((e, i) => '<article class="print-card"><figure><img src="assets/history-' + (i + 1) + '.webp" alt=""><figcaption>Illustration</figcaption></figure><div><h3>' +
    e.date + ' · ' + e.title + '</h3><p lang="mt">' + e.mt + '</p><p>' + source(e.source) + '</p></div></article>').join(''),
  worksheets: () => '<ol><li>Put the printed cards in historical order. Explain how you used place value to compare 1530 and 1693.</li><li>On a metre of string labelled 1500–2000, predict and measure the distance of each dated card. Show your calculation.</li><li>Find the years between 1530 and 1693, 1693 and 1973, and 1530 and 1973. Which of the first two gaps is longer and by how many years?</li><li>Draw a display with equal visual gaps and then one with proportional gaps. Which reflects time accurately and why?</li><li>Find the lengths you would need to display 500 years at 5, 10 and 20 years per centimetre. Which fits 50 cm exactly?</li><li>Position the hypothetical year 1800 between 1693 and 1973. Calculate both gaps and explain which endpoint is closer.</li></ol><h3>Individual transfer assessment</h3><p>A 40 cm display covers 1600–2000. Mark 1693, a hypothetical 1750 and 1973. Correct the claim that 1750 is halfway between 1693 and 1973. Find both gaps, choose the scale, measure from 1600 and explain how to catch spacing errors.</p><p>Working and evidence</p><p>____________________________________________________________</p><p>____________________________________________________________</p><p>____________________________________________________________</p>',
  answers: () => '<ol><li>Roman period → medieval period → 1530 → 1693 → eighteenth century → 1973 → present. For dated events, compare digits from the highest place value. A period spans years.</li><li>(1530 − 1500) ÷ 5 = 6 cm. (1693 − 1500) ÷ 5 = 38.6 cm (about 39 cm). (1973 − 1500) ÷ 5 = 94.6 cm (about 95 cm).</li><li>1693 − 1530 = 163; 1973 − 1693 = 280; 1973 − 1530 = 443. The second gap is 280 − 163 = 117 years longer.</li><li>B is proportional. First case: align 1693 to 38.6% of the 1500–2000 number line. Second: slide 1973 to 94.6%. Third: 1700 should be 40% along; 200 and 300 years require different lengths.</li><li>500 ÷ 5 = 100 cm, 500 ÷ 10 = 50 cm, 500 ÷ 20 = 25 cm. The 10-year scale fits exactly. Five years per centimetre gives the largest representation; elapsed years stay constant.</li><li>1800 gives 107 and 173 years, closer to 1693. 1850 gives 157 and 123, closer to 1973. 1833 gives 140 and 140, equidistant. Hypothetical years need historical evidence before they can be assigned events.</li></ol><h3>Final assessment</h3><p>57 and 223 years. The actual midpoint is 1833. Use 1 cm = 10 years, since 400 ÷ 10 = 40 cm. Positions from 1600 are 9.3 cm, 15 cm and 37.3 cm. Check that the same number of years always takes the same space. Accept alternative evidence-based explanations.</p>',
  rubric: () => {
    const descriptors = [
      ['Chronology','Places cards by guesswork.','Orders dated cards with help.','Orders all cards and distinguishes Roman period from 1530.','Explains why broad periods belong on bands.'],
      ['Number sense','Reads some digits in isolation.','Compares hundreds with a place-value chart.','Uses the first differing digit to order 1530 and 1693.','Explains the strategy on unfamiliar near-matching years.'],
      ['Interval accuracy','Counts marks without using their values.','Finds one gap with guided jumps.','Calculates all three intervals with appropriate working.','Checks 163 + 280 = 443 independently.'],
      ['Scale','Spaces cards equally by eye.','Uses a selected scale with reminders.','Positions 1693 at 38.6 cm on the classroom line.','Adjusts scale and explains how measurement precision changes.'],
      ['Critical thinking','Identifies a preferred display by appearance.','Spots that gaps look suspicious.','Identifies an inconsistent scale using numerical evidence.','Proposes a reproducible check for any display.'],
      ['Reasoning','Gives an answer with no working.','Names a method but gives limited evidence.','Justifies the longer gap with 280 − 163 = 117.','Uses two representations to check and defend the answer.'],
      ['Transfer','Needs direct modelling to start the new board.','Finds one gap or one placement with support.','Chooses a scale and positions the hypothetical checkpoint accurately.','Explains trade-offs for two differently sized exhibition boards.']
    ];
    return '<p>Judge each criterion independently. Use written working, talk, peg placement and revisions as evidence. The app checks objective answers; the teacher judges the explanations.</p><div class="table-wrap"><table><thead><tr>' + ['Criterion','Emerging','Developing','Achieved','Extending'].map(t => '<th>' + t + '</th>').join('') + '</tr></thead><tbody>' + descriptors.map(row => '<tr>' + row.map((cell,i) => i ? '<td>' + cell + '</td>' : '<th scope="row">' + cell + '</th>').join('') + '</tr>').join('') + '</tbody></table></div>';
  },
  sources: () => '<p>Reference links require Internet access. The curriculum documents give the full wording of the learning outcomes.</p><ul>' + Object.keys(sources).map(key => '<li>' + source(key) + '</li>').join('') + '</ul><h3>Asset register</h3><p>The storybook scenes are original generated illustrations for this project. The historical cards use artistic interpretations and link to written sources. Local copies of DM Sans and Bricolage Grotesque are provided under the SIL Open Font License.</p>'
};
function showFeedback(id, message, ok) {
  const target = $('#fb-' + id);
  if (!target) return;
  target.textContent = message;
  target.classList.toggle('ok', ok);
  if (!state.settings.reduce && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.getAnimations().forEach(animation => animation.cancel());
    target.animate([{transform:'translateY(5px)',opacity:.55},{transform:'translateY(0)',opacity:1}], {duration:260,easing:'ease-out'});
  }
}
function recordAttempt(id, ok, message) {
  const prior = state.attempts.at(-1);
  if (!prior || prior.id !== id || prior.ok !== ok || prior.message !== message) {
    state.attempts.push({id,ok,message});
    if (state.attempts.length > 100) state.attempts.shift();
  }
}
function report(id, ok, message, missionId = id) {
  state.evidence[id] = message;
  recordAttempt(id, ok, message);
  if (Object.hasOwn(titles, missionId)) state.complete[missionId] = ok;
  persist();
  nav();
  showFeedback(id, message, ok);
}
const hasNote = key => (state.notes[key] || '').trim().length > 0;
const notePrompt = ' Add your reasoning before marking the mission complete. Your teacher can review it in the notebook.';
function resultWithNote(id, correct, validMessage, retryMessage, key = id, missionId = id) {
  const written = hasNote(key);
  report(id, correct && written, correct ? validMessage + (written ? ' Reasoning saved for teacher review.' : notePrompt) : retryMessage, missionId);
}
function formResult(id, data) {
  if (id === 'measure') {
    const earlier = +data.earlier, later = +data.later;
    if (earlier > later) { showFeedback(id, 'The earlier year should be the smaller number.', false); return; }
    const distance = later - earlier;
    const message = distance + ' years · ' + (distance / lab.scale) + ' cm at ' + lab.scale + ' years per centimetre.';
    state.answers[id] = data;
    report(id, true, message);
    $('#measurement').innerHTML = timeline({segment:[earlier,later],markers:[{year:earlier,label:earlier},{year:later,label:later}]});
    return;
  }
  if (id === 'insert') {
    const year = +data.year;
    if (state.extras.includes(year) || years.includes(year)) { showFeedback(id, 'That year is already on the laboratory line.', false); return; }
    state.extras.push(year);
    lab.start = Math.max(1500,Math.min(2000-lab.span,year-Math.floor(lab.span/2)));
    persist();
    render();
    showFeedback(id, 'Added ' + year + ' as a hypothetical year.', true);
    return;
  }
  state.answers[id] = data;
  persist();
  if (id === 'm1') {
    state.answers[id] = { order:state.order.map(i => events[i].date).join(' → ') };
    resultWithNote(id, state.order.every((value,i) => value === i), 'The cards are in chronological order.', 'Compare the earliest periods first. For the dated cards, compare thousands, hundreds, tens and units.');
  } else if (id === 'm2') {
    const positions = years.map(y => (y - 1500) / 5);
    const correct = years.every((y,i) => +data['y'+y] === positions[i] || +data['y'+y] === Math.round(positions[i]));
    const detail = years.map((y,i) => y + ': ' + (y-1500) + ' ÷ 5 = ' + positions[i] + ' cm (you entered ' + data['y'+y] + ' cm)').join(' · ');
    const ready = correct && hasNote('m2-predictions');
    report(id, ready, (correct ? 'Your positions match the model to the nearest centimetre. ' : 'Compare your pegs with the model. ') + detail + (hasNote('m2-predictions') ? '' : ' Record your predictions.'), id);
    $('#physical-model').innerHTML = stringTimeline(true);
  } else if (id.startsWith('calc')) {
    const i = Number(id.slice(4));
    const [start,end] = intervals[i];
    const expected = end-start;
    const expression = data.working.replace(/\s/g,'').replace(/[−–]/g,'-');
    const parts = expression.split('=');
    const validSubtraction = parts[0] === end + '-' + start && (parts.length === 1 || (parts.length === 2 && parts[1] === String(expected)));
    const terms = parts[0].split('+');
    const validAddition = parts.length === 2 && terms.length > 1 && terms.every(t => /^\d+$/.test(t)) &&
      parts[1] === String(terms.reduce((sum,t) => sum + Number(t),0)) &&
      (Number(parts[1]) === expected || (Number(terms[0]) === start && Number(parts[1]) === end));
    const valid = +data.answer === expected && (validSubtraction || validAddition);
    state.evidence[id] = valid ? expected + ' years. Working and answer agree.' : 'Recheck the subtraction or show jumps as an addition equation.';
    state.evidence['correct-' + id] = valid;
    recordAttempt(id, valid, state.evidence[id]);
    state.complete.m3 = false;
    persist();
    nav();
    showFeedback(id, state.evidence[id], valid);
    $('#calc-line-' + i).innerHTML = timeline({segment:[start,end],markers:[{year:start,label:start},{year:end,label:end}]});
  } else if (id === 'm3') {
    const all = intervals.every((_,i) => state.evidence['correct-calc'+i]);
    resultWithNote(id, all && data.longer === 'second' && +data.difference === 117, 'The 280-year interval is 117 years longer.', all ? 'Compare both bar lengths and subtract the smaller gap from the larger.' : 'Check all three calculations first.');
    if (all) $('#comparison').innerHTML = bars({first:163,second:280,labels:['1530–1693','1693–1973']});
  } else if (id.startsWith('museum')) {
    const c = museumCases[museumCase];
    const correct = data.choice === 'b' && +data.position === c.target && data.longer === 'second';
    resultWithNote(id, correct, 'The position and interval comparison match Timeline B.', 'Compare the printed years with the tick marks. Use the gaps in years to check the display.', id, museumCase === 0 ? 'm4' : '');
    if (correct) $('#museum-correction').innerHTML = timeline({markers:c.years.map(year => ({year,label:year})),segment:[c.years[0],c.years[2]],label:'Corrected museum timeline'}) + bars({first:c.years[1]-c.years[0],second:c.years[2]-c.years[1],labels:[c.years[0]+'–'+c.years[1],c.years[1]+'–'+c.years[2]]});
  } else if (id === 'm5') {
    const explored = state.scaleSeen.length === 3;
    resultWithNote(id, explored && +data.scale === 10, 'At 10 years per centimetre, 500 years fits in exactly 50 cm.', explored ? 'Divide 500 years by the years represented by one centimetre.' : 'Try all three scale buttons before submitting.');
  } else if (id.startsWith('missing')) {
    const year = mysteryYears[state.challenge];
    const after = year-1693, before = 1973-year;
    const nearer = after === before ? 'equal' : after < before ? 'early' : 'late';
    const correct = +data.position === year && +data.after === after && +data.before === before && data.closer === nearer;
    resultWithNote(id, correct, 'The two gaps add up to 280 years and your placement matches.', 'Check the year position and both distances. The smaller gap gives the nearer date.', id, state.challenge === 0 ? 'm6' : '');
    if (correct) $('#mystery-line').innerHTML = bars({first:after,second:before,labels:['Years after 1693','Years before 1973']});
  } else if (id === 'final') {
    const correct = +data.scale === 10 && +data.first === 57 && +data.second === 223 && +data.position === 1750;
    const written = ['final-error','final-scale','final-prevent'].every(hasNote);
    report(id, correct && written, correct ? (written ? 'Numerical answers are correct. Your explanations are saved for teacher review.' : 'Numerical answers are correct. Complete all three explanations.') : 'Review your gaps, year position and board scale. Check how many centimetres 400 years will use.');
    if (correct) $('#final-diagram').innerHTML = timeline({start:1600,markers:[{year:1693,label:1693},{year:1750,label:1750},{year:1973,label:1973}],segment:[1693,1973]});
  }
}
function download(name, body, type) {
  const url = URL.createObjectURL(new Blob([body], {type}));
  const anchor = Object.assign(document.createElement('a'), {href:url,download:name});
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function downloadLines() {
  const start = 1500, end = 2000, left = 45, right = 755;
  const x = year => left + (year-start)/(end-start)*(right-left);
  const items = labMarkers();
  const height = 166 + Math.ceil(items.length/3) * 20;
  const key = items.map((item,i) => '<text x="' + (45+i%3*245) + '" y="' + (147+Math.floor(i/3)*20) + '">' + (i+1) + '. ' + esc(item.label) + '</text>').join('');
  download('mdina-timeline.svg','<svg xmlns="http://www.w3.org/2000/svg" width="800" height="' + height + '" viewBox="0 0 800 ' + height + '"><rect width="100%" height="100%" fill="#fffaf0"/><g fill="#30251d" font-family="sans-serif" font-size="13"><text x="45" y="24" font-size="19">Mdina scaled timeline</text><path d="M45 95H755" stroke="#30251d" stroke-width="2"/>' +
    ticks(start,end,100).map(year => '<path d="M' + x(year) + ' 90v12" stroke="#30251d"/><text x="' + x(year) + '" y="122" text-anchor="middle">' + year + '</text>').join('') +
    items.map((item,i) => '<path d="M' + x(item.year) + ' 92V' + (61-i%2*14) + '" stroke="#8d3c25"/><text x="' + x(item.year) + '" y="' + (57-i%2*14) + '" text-anchor="middle">' + (i+1) + '</text>').join('') + key + '</g></svg>', 'image/svg+xml');
}
function moveOrder(id, destination, restoreAction) {
  const from = state.order.indexOf(id);
  const to = Math.max(0, Math.min(state.order.length - 1, destination));
  if (from === to) return;
  state.order.splice(from,1);
  state.order.splice(to,0,id);
  state.complete.m1 = false;
  persist();
  render();
  const action = restoreAction && $('button[data-action="reorder"][data-event="' + id + '"][data-value="' + restoreAction + '"]:not(:disabled)');
  (action || $('[data-sort="' + id + '"] button')).focus({preventScroll:true});
  showFeedback('m1', events[id].title + ' moved to position ' + (to + 1) + '.', true);
}
function updatePosition(marker, year) {
  const track = marker.closest('.track');
  const start = +track.dataset.start, end = +track.dataset.end;
  const value = Math.max(start,Math.min(end,year));
  const field = $('input[name="' + marker.dataset.drag + '"]', main);
  if (!field) return;
  marker.style.setProperty('--position',(value-start)/(end-start)*100+'%');
  marker.setAttribute('aria-label',marker.textContent + '. Current position ' + value + '. Use arrow keys or the year input.');
  field.value = value;
}
function speak(eventIndex) {
  const status = $('#audio-status');
  if (!window.speechSynthesis) { status.textContent = 'Narration is unavailable on this device. Read the text above.'; return; }
  const maltese = eventIndex !== undefined;
  const lang = maltese ? 'mt-MT' : 'en-GB';
  const voices = speechSynthesis.getVoices();
  const voice = voices.find(item => item.lang.toLowerCase() === lang.toLowerCase()) ||
    voices.find(item => item.lang.toLowerCase().startsWith(lang.slice(0,2)));
  if (!voice) { status.textContent = 'No ' + (maltese ? 'Maltese' : 'English') + ' voice is available. Read the text above.'; return; }
  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(maltese ? events[+eventIndex].mt : $('#intro-script').textContent);
  speech.lang = lang;
  speech.voice = voice;
  speech.onerror = () => { if (status.isConnected) status.textContent = 'Narration ended or could not start.'; };
  speechSynthesis.speak(speech);
}
document.addEventListener('click', event => {
  const control = event.target.closest('button');
  if (!control) return;
  const {page:target,action,value,event:index} = control.dataset;
  if (target) {
    if (control.dataset.resource) resource = control.dataset.resource;
    go(target);
    return;
  }
  switch (action) {
    case 'intro': intro(); break;
    case 'pause-intro':
      introPaused = !introPaused;
      $('.intro').classList.toggle('paused',introPaused);
      control.textContent = introPaused ? 'Resume' : 'Pause';
      break;
    case 'settings': settings(); break;
    case 'fullscreen':
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
      break;
    case 'speak': speak(index); break;
    case 'portal': portal(+index); break;
    case 'flip-card': {
      const reverse = document.getElementById(control.getAttribute('aria-controls'));
      const opened = reverse.hidden;
      reverse.hidden = !opened;
      control.setAttribute('aria-expanded', String(opened));
      const label = $('.clue-label span', control);
      if (label) label.textContent = opened ? 'Hide clue' : 'Flip to reveal a clue';
      break;
    }
    case 'discovery':
      state.notes['discovery-' + index] = events[+index].date + ' · ' + events[+index].title + ' · ' + events[+index].mt;
      persist();
      $('#audio-status').textContent = 'Discovery saved in your notebook.';
      break;
    case 'lab-mode': lab.mode = value; render(); break;
    case 'pan': lab.start = Math.max(1500,Math.min(2000-lab.span,lab.start + +value*lab.span/2)); lab.start = Math.round(lab.start); render(); break;
    case 'zoom':
      lab.span = Math.max(125,Math.min(500,lab.span * +value));
      lab.start = Math.min(2000-lab.span,lab.start);
      render();
      break;
    case 'reorder': moveOrder(+index, state.order.indexOf(+index) + +value, value); break;
    case 'clear-extras': state.extras = []; persist(); render(); break;
    case 'scale': {
      missionScale = +value;
      if (!state.scaleSeen.includes(missionScale)) state.scaleSeen.push(missionScale);
      persist();
      const rail = $('.scale-rail');
      const width = 100 * 5 / missionScale;
      rail.style.setProperty('--width', width+'%');
      rail.style.minWidth = width*5+'px';
      $('.board-strip').style.setProperty('--size', width+'%');
      $('#scale-length').textContent = 500/missionScale;
      main.querySelectorAll('[data-action="scale"]').forEach(item => item.setAttribute('aria-pressed',String(item === control)));
      break;
    }
    case 'museum-case': museumCase = +value; render(); break;
    case 'mystery': state.challenge = +value; persist(); render(); break;
    case 'resource': resource = value; render(); break;
    case 'print': window.print(); break;
    case 'export-line': downloadLines(); break;
    case 'export-notes':
      download('mdina-notebook.html','<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>Time Investigator Notebook</title><style>body{font:16px/1.5 system-ui;margin:2rem auto;max-width:50rem;padding:1rem}li,p{white-space:pre-wrap}</style><h1>Time Investigator Notebook</h1>' +
        notebookContent() + '<h3>Reflections</h3>' + reflections.map((q,i) => '<h4>' + q + '</h4><p>' + esc(state.notes['reflection-'+i]) + '</p>').join('') +
        '<h4>Self-assessment</h4><p>' + esc({'with-help':'I can explain it with help',some:'I can explain some of it',independent:'I can explain it independently'}[state.notes.self]) + '</p></html>', 'text/html');
      break;
    default: return;
  }
  if (!control.isConnected && action !== 'reorder') {
    const replacement = [...main.querySelectorAll('button[data-action]')].find(item => item.dataset.action === action && item.dataset.value === value && !item.disabled);
    (replacement || main).focus({preventScroll:true});
  }
});
document.addEventListener('submit', event => {
  const id = event.target.dataset.form;
  if (!id) return;
  event.preventDefault();
  formResult(id,Object.fromEntries(new FormData(event.target)));
});
document.addEventListener('input', event => {
  const { note:key } = event.target.dataset;
  if (key) {
    state.notes[key] = event.target.value;
    const printNote = $('.note-print',event.target.parentElement);
    if (printNote) printNote.textContent = event.target.value;
    persist();
  }
  if (event.target.name === 'position' && event.target.value && event.target.validity.valid) {
    const marker = $('[data-drag="position"]', main);
    if (marker) updatePosition(marker,+event.target.value);
  }
});
document.addEventListener('change', event => {
  const key = event.target.dataset.setting;
  if (key) {
    state.settings[key] = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    applySettings();
    persist();
    if (key === 'support') render();
  }
  if (event.target.hasAttribute('data-lab-scale')) { lab.scale = +event.target.value; render(); $('[data-lab-scale]').focus(); }
});
document.addEventListener('keydown', event => {
  const marker = event.target.closest('[data-drag]');
  const direction = {ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[event.key];
  if (!marker || !direction) return;
  event.preventDefault();
  const input = $('input[name="' + marker.dataset.drag + '"]',main);
  updatePosition(marker,+input.value + direction*(event.shiftKey ? 10 : 1));
});
document.addEventListener('pointerdown', event => {
  const marker = event.target.closest('[data-drag]');
  const grip = event.target.closest('.drag-handle');
  if ((!marker && !grip) || event.button !== 0 || !event.isPrimary) return;
  const handle = marker || grip;
  handle.setPointerCapture(event.pointerId);
  drag = {marker,grip,pointerId:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
});
document.addEventListener('pointermove', event => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y) > 4) drag.moved = true;
  if (!drag.moved || !drag.marker) return;
  const track = drag.marker.closest('.track');
  const rect = track.getBoundingClientRect();
  updatePosition(drag.marker,Math.round(+track.dataset.start + (event.clientX-rect.left)/rect.width*(track.dataset.end-track.dataset.start)));
});
document.addEventListener('pointerup', event => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  const {grip,moved} = drag;
  drag = null;
  if (!grip || !moved) return;
  const destination = document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-sort]');
  if (destination) moveOrder(+grip.closest('[data-sort]').dataset.sort,state.order.indexOf(+destination.dataset.sort));
});
document.addEventListener('pointercancel', () => { drag = null; });
dialog.addEventListener('close', () => { clearInterval(introTimer); window.speechSynthesis?.cancel(); });
window.addEventListener('hashchange', () => {
  const target = location.hash.slice(1) || 'home';
  if (target !== page) go(target);
});
document.querySelectorAll('[data-icon]').forEach(element => element.insertAdjacentHTML('afterbegin',icon(element.dataset.icon)));
applySettings();
if (Object.hasOwn(titles,location.hash.slice(1))) page = location.hash.slice(1);
render();
if (page === 'home') startOpening();
