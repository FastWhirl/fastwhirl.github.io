'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const menu = $('#menu');
function navigation(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => navigation(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => { if (!menu.contains(event.target)) navigation(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') navigation(false); });
function choose(selector, button, attr = 'aria-pressed') {
  all(selector).forEach(item => item.setAttribute(attr, String(item === button)));
}

const dialog = $('#player'), viewer = $('#viewer');
const trials = all('.trial'), concept = $('#concept');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 600px) and (orientation: portrait)');
const compact = matchMedia('(max-width: 760px)');
const autoPlay = () => !reduce.matches && !navigator.connection?.saveData;
const previews = [
  { video: $('#opening'), key: 'opening', label: 'simulation' },
  { video: $('#mosaic'), key: 'grid', label: 'demonstrations' },
  { video: concept, key: 'method', label: 'illustration' },
  { video: $('#match'), key: 'test', label: 'comparison' }
];
const visible = new Set();
const nearby = new Set();

function sourceFor(video) {
  const { src, small, portrait } = video.dataset;
  if (small && compact.matches) return small;
  if (portrait && phone.matches) return portrait;
  return src;
}
function setMotion(item, enabled) {
  item.enabled = enabled;
  const button = $('#toggle-' + item.key);
  button.querySelector('use').setAttribute('href', enabled ? '#pause' : '#play');
  button.setAttribute('aria-label', (enabled ? 'Pause ' : 'Play ') + item.label);
}
function syncClips() {
  for (const item of previews) {
    const video = item.video;
    const active = visible.has(video) && !document.hidden && !dialog.open;
    if (!active || !item.enabled) video.pause();
    if (!active && !nearby.has(video)) continue;
    const src = sourceFor(video);
    const poster = (item.key === 'opening' ? video.dataset.src : src).replace('.mp4', '.webp');
    if (video.getAttribute('poster') !== poster) video.poster = poster;
    if (video.hasAttribute('src') && video.getAttribute('src') !== src) {
      video.removeAttribute('src');
      video.load();
    }
    if (!active || !item.enabled) continue;
    if (!video.hasAttribute('src')) video.src = src;
    video.muted = true;
    if (video.paused) video.play().catch(err => {
      if (err.name === 'NotAllowedError') setMotion(item, false);
    });
  }
}
// Fetch only a still as a section approaches. A passing scroll should not
// start several video downloads while moving to a distant anchor.
const nearObserver = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (e.isIntersecting) nearby.add(e.target);
    else nearby.delete(e.target);
  }
  syncClips();
}, { rootMargin: '240px 0px' });
const pending = new Map();
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting, intersectionRatio } of entries) {
    clearTimeout(pending.get(target));
    pending.delete(target);
    if (!isIntersecting || intersectionRatio < .05) {
      visible.delete(target);
    } else if (target.id === 'opening') {
      visible.add(target);
    } else {
      pending.set(target, setTimeout(() => {
        pending.delete(target);
        visible.add(target);
        syncClips();
      }, 150));
    }
  }
  syncClips();
}, { threshold: .05 });
for (const item of previews) {
  setMotion(item, autoPlay());
  $('#toggle-' + item.key).onclick = () => {
    setMotion(item, !item.enabled);
    if (item.enabled && pending.has(item.video)) visible.add(item.video);
    syncClips();
  };
  nearObserver.observe(item.video);
  observer.observe(item.video);
}
document.addEventListener('visibilitychange', syncClips);
reduce.addEventListener('change', () => {
  previews.forEach(item => setMotion(item, autoPlay()));
  syncClips();
});
compact.addEventListener('change', syncClips);
phone.addEventListener('change', syncClips);
const captions = {
  contact: $('#concept-caption').textContent,
  twins: 'Both models start from the same grasp. One policy controls both rollouts.',
  dice: 'The solid line shows the measured thumb angle. The dashed line shows the simulation.',
  multi: 'The display includes both training objects and objects reserved for testing.',
  transfer: 'The duck and Daruma clips show separate simulated and real trials.'
};
all('[data-step]').forEach(button => button.onclick = () => {
  const key = button.dataset.step;
  if (button.getAttribute('aria-expanded') === 'true') return;
  choose('[data-step]', button, 'aria-expanded');
  all('.method-list p').forEach(node => node.hidden = node.id !== key + '-text');
  concept.classList.toggle('letterbox', key === 'dice');
  concept.pause();
  concept.dataset.src = 'media/method/' + key + '.mp4?v=37';
  concept.setAttribute('aria-label', captions[key]);
  $('#concept-caption').textContent = captions[key];
  syncClips();
});
let current = -1;
const repeat = $('#repeat');
let repeatTimer;
function setRepeat(enabled) {
  clearTimeout(repeatTimer);
  repeat.setAttribute('aria-pressed', String(enabled));
  if (enabled && current >= 0 && dialog.open && viewer.ended) viewer.play().catch(() => {});
}
setRepeat(!reduce.matches);
repeat.onclick = () => setRepeat(repeat.getAttribute('aria-pressed') !== 'true');
reduce.addEventListener('change', () => setRepeat(!reduce.matches));
function scheduleRepeat() {
  clearTimeout(repeatTimer);
  if (!dialog.open || document.hidden || !viewer.ended || current < 0 || repeat.getAttribute('aria-pressed') !== 'true') return;
  repeatTimer = setTimeout(() => {
    if (dialog.open && !document.hidden && viewer.ended) viewer.play().catch(() => {});
  }, 1100);
}
viewer.addEventListener('ended', scheduleRepeat);
document.addEventListener('visibilitychange', scheduleRepeat);
viewer.addEventListener('play', () => clearTimeout(repeatTimer));
const quality = $('#quality');
const connection = navigator.connection;
const lightFilm = compact.matches || connection?.saveData ||
  ['slow-2g', '2g', '3g'].includes(connection?.effectiveType) || connection?.downlink < 7;
quality.value = lightFilm ? '720' : '1080';
function filmSource() {
  const name = dialog.classList.contains('portrait') ? 'film-portrait' : 'film';
  return 'media/' + name + (quality.value === '720' ? '-720.mp4?v=37' : '.mp4?v=36');
}
quality.onchange = () => {
  const time = viewer.currentTime, paused = viewer.paused;
  viewer.src = filmSource();
  viewer.currentTime = time;
  if (!paused) viewer.play().catch(() => {});
};
function play(index) {
  current = index;
  const demo = index >= 0, identification = index === -2;
  const link = demo ? trials[index] : $(identification ? '[data-identification]' : '[data-film]');
  const portrait = index === -1 && phone.matches;
  dialog.classList.toggle('portrait', portrait);
  quality.hidden = index !== -1;
  const src = index === -1 ? filmSource() : link.getAttribute('href');
  $('#paging').hidden = !demo;
  $('#clip-name').textContent = demo ? trials[index].dataset.name + ' · Real robot' : identification ? 'DICE · 21-joint system identification' : 'FastWhirl · Project film';
  $('#position').textContent = demo ? (index + 1) + ' / ' + trials.length : '';
  viewer.pause();
  viewer.poster = src.replace('-720.mp4?v=37', '.mp4?v=36').replace('.mp4', '.webp');
  clearTimeout(repeatTimer);
  viewer.loop = false;
  viewer.muted = demo;
  viewer.src = src;
  if (!dialog.open) dialog.showModal();
  syncClips();
  viewer.play().catch(() => {});
}
function bindPlayer(link, index) {
  link.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !dialog.showModal) return;
    e.preventDefault();
    play(index);
  };
}
all('[data-film]').forEach(a => bindPlayer(a, -1));
all('[data-identification]').forEach(a => bindPlayer(a, -2));
trials.forEach(bindPlayer);
const advance = delta => play((current + delta + trials.length) % trials.length);
$('#prev').onclick = () => advance(-1);
$('#next').onclick = () => advance(1);
$('#exit').onclick = () => dialog.close();
dialog.onkeydown = e => {
  if (current < 0 || e.target === viewer) return;
  if (e.key === 'ArrowRight') advance(1);
  if (e.key === 'ArrowLeft') advance(-1);
};
dialog.onclick = e => {
  const r = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
};
dialog.onclose = () => {
  clearTimeout(repeatTimer);
  viewer.pause();
  viewer.removeAttribute('src');
  viewer.load();
  syncClips();
};

const chart = $('#chart'), reading = $('#reading');
const sphereProtocol = $('#protocol').textContent;
let task = 'sphere';
function setTask(key) {
  task = key;
  const one = key === 'sphere';
  choose('[data-task]', all('[data-task]').find(b => b.dataset.task === key));
  $('#task-name').textContent = one ? 'Training on a sphere' : 'Multi-object training';
  $('#time').innerHTML = one ? '28.7 <span>min</span>' : '3.09 <span>h</span>';
  $('#protocol').textContent = one
    ? sphereProtocol
    : 'Twin world models train one policy across multiple objects. Each goal requires a 0.50-second hold. We measure the time to 90% goal success in each run, then average the three times.';
  $('#key-caption').textContent = one ? 'Single run' : 'Mean and range · 3 runs';
  $('#axis').textContent = one ? 'Training time (minutes)' : 'Training time (hours)';
  draw();
}
all('[data-task],[data-go]').forEach(b => b.onclick = () => setTask(b.dataset.task || b.dataset.go));
function draw() {
  const w = chart.clientWidth, h = chart.clientHeight;
  if (!w || !h) return;
  reading.hidden = true;
  const one = task === 'sphere', data = curves[task], limit = one ? 30 : 4;
  const L = 41, R = w - 16, T = 17, B = h - 28;
  const x = t => L + t / limit * (R - L);
  const y = score => B - score / 100 * (B - T);
  const path = (arr, i) => arr.map(p => x(p[0]).toFixed(2) + ',' + y(p[i]).toFixed(2)).join(' ');
  const text = (a,b,s,align='end',color='#516581') => '<text x="'+a+'" y="'+b+'" fill="'+color+'" font-size="12" text-anchor="'+align+'">'+s+'</text>';
  let html = '<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#1871ff" stop-opacity=".19"/><stop offset="1" stop-color="#1871ff" stop-opacity=".008"/></linearGradient></defs>';
  for (const pct of [0,25,50,75,100]) {
    html += '<line x1="'+L+'" x2="'+R+'" y1="'+y(pct)+'" y2="'+y(pct)+'" stroke="#e0e8f1" stroke-width="1"/>' + text(L-8,y(pct)+4,pct+'%');
  }
  for (let t=0;t<=limit;t+=one ? (w<330?10:5):1) html+=text(x(t),B+22,t,'middle');
  html+='<line x1="'+L+'" x2="'+R+'" y1="'+y(90)+'" y2="'+y(90)+'" stroke="#ff702c" stroke-dasharray="5 5"/>'+text(L-8,y(90)+4,'90%','end','#b54612');
  if (one) html+='<polygon fill="url(#wash)" points="'+x(data[0][0])+','+B+' '+path(data,1)+' '+x(data.at(-1)[0])+','+B+'"/>';
  else html+='<polygon fill="#c4ddff" points="'+path(data,2)+' '+path([...data].reverse(),3)+'"/>';
  html+='<polyline fill="none" stroke="#145efa" stroke-width="2.4" points="'+path(data,1)+'"/>';
  if(one)html+='<circle cx="'+x(data.at(-1)[0])+'" cy="'+y(data.at(-1)[1])+'" r="5.6" fill="#145efa" stroke="white" stroke-width="2"/>';
  chart.innerHTML=html+'<g id="pointer" visibility="hidden"><line y1="'+T+'" y2="'+B+'" stroke="#6b7b92" stroke-dasharray="3 4"/><circle r="5.5" fill="#145efa" stroke="white" stroke-width="2"/></g>';
  const pointer = $('#pointer');
  let index = data.length-1;
  chart.setAttribute('aria-valuemin',0);
  chart.setAttribute('aria-valuemax',index);
  function show(i, display=true){
    index = Math.max(0, Math.min(i, data.length - 1));
    const [time, score] = data[index];
    const value = time.toFixed(2)+(one?' min':' h')+' · '+score.toFixed(2)+'%';
    chart.setAttribute('aria-valuenow',index);
    chart.setAttribute('aria-valuetext',value);
    if(!display)return;
    pointer.setAttribute('visibility','visible');
    pointer.setAttribute('transform','translate('+x(time)+' 0)');
    pointer.lastElementChild.setAttribute('cy',y(score));
    reading.textContent=value;
    reading.hidden=false;
    reading.style.left = Math.max(0,Math.min(w-reading.offsetWidth,x(time)-reading.offsetWidth/2))+'px';
    reading.style.top = (y(score)>53 ? y(score)-45 : y(score)+12)+'px';
  }
  function hide(){reading.hidden=true;pointer.setAttribute('visibility','hidden');}
  show(index,false);
  chart.onpointermove = chart.onpointerdown = e => {
    const t=(e.clientX-chart.getBoundingClientRect().left-L)/(R-L)*limit;
    show(data.reduce((best, row, i) => Math.abs(row[0]-t)<Math.abs(data[best][0]-t) ? i : best,0));
  };
  chart.onblur = chart.onpointerleave = chart.onpointercancel = hide;
  chart.onfocus = () => show(index);
  chart.onkeydown = e => {
    const targets={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:data.length-1,PageUp:index+30,PageDown:index-30};
    if (e.key in targets){e.preventDefault();show(targets[e.key]);}
    if(e.key==='Escape')hide();
  };
}
new ResizeObserver(draw).observe(chart);
draw();

// Preprint, Table III. SR >= 3 on 15 held-out objects in simulation, in percent.
const values = {
  all:     [70.9, 64.1, 62.9, 49.1],
  curved:  [80.2, 74.7, 72.8, 58.1],
  faceted: [70.2, 65.5, 63.8, 52.9],
  complex: [62.3, 51.9, 52.1, 36.3]
};
const names = ['FastWhirl', 'Single world model', 'Without local geometry', 'Without gradient conditioning'];
const rows = names.map(name => {
  const row = document.createElement('div');
  row.className='bar-row';
  row.innerHTML='<span>'+name+'</span><div class="track"><i></i></div><strong></strong>';
  $('#benchmark').appendChild(row);
  return row;
});
function updateBars(){
  rows.forEach((row,i) => {
    const n=values[$('#group').value][i];
    row.querySelector('i').style.width=n+'%';
    row.querySelector('strong').textContent=n.toFixed(1)+'%';
  });
}
$('#group').onchange=updateBars;
updateBars();
all('[data-copy]').forEach(button => {
  let resetCopy;
  const label = button.querySelector('span'), initial = label.textContent;
  button.onclick = async () => {
    const entry = document.getElementById(button.dataset.copy);
    let ok = false;
    try {
      await navigator.clipboard.writeText(entry.textContent);
      ok = true;
    } catch {
      const range = document.createRange(), selection = getSelection();
      range.selectNodeContents(entry);
      selection.removeAllRanges();
      selection.addRange(range);
      try { ok = document.execCommand('copy'); } catch {}
      if (ok) selection.removeAllRanges();
    }
    label.textContent = ok ? 'Copied' : 'Text selected';
    clearTimeout(resetCopy);
    resetCopy = setTimeout(() => label.textContent = initial, 2200);
  };
});
