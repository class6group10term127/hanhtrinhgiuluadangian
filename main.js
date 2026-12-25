/* ============================================================
   MAIN — Logic trang chính
   ============================================================ */

/* ============ 1. NHẠC NỀN ============ */
const TRACKS = [
  { name:'Non',  src:'music/non.mp3' },
  { name:'Nước', src:'music/nuoc.mp3' }
];
let curTrack = -1;
const audio = document.getElementById('bgMusic');
const mBtn = document.getElementById('musicBtn');
const mLabel = document.getElementById('musicLabel');

function updateMusicUI(){
  if(!audio) return;
  const playing = !audio.paused;
  window._isPlayingMusic = playing;
  mBtn.classList.toggle('playing', playing);
  if(playing){
    const name = TRACKS[curTrack]?.name || '';
    mLabel.textContent = t('music_playing').replace('{t}', name);
    mBtn.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>`;
  } else {
    mLabel.textContent = t('music_label');
    mBtn.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>`;
  }
}
function playTrack(i){
  curTrack = i;
  audio.src = TRACKS[i].src;
  audio.loop = true;
  audio.play().then(updateMusicUI).catch(()=>{ updateMusicUI(); });
}
let lastMusicClick = 0;
mBtn.addEventListener('click', ()=>{
  const now = Date.now();
  if(now - lastMusicClick < 3500 && !audio.paused){
    playTrack((curTrack + 1) % TRACKS.length);
  } else {
    if(audio.paused){ playTrack(curTrack < 0 ? 0 : curTrack); }
    else { audio.pause(); updateMusicUI(); }
  }
  lastMusicClick = now;
});
audio.addEventListener('ended', ()=>{ if(curTrack>=0) audio.play(); });
audio.addEventListener('play', updateMusicUI);
audio.addEventListener('pause', updateMusicUI);

/* ============ 2. NỐT NHẠC BAY ============ */
(function notes(){
  const wrap = document.getElementById('heroNotes');
  if(!wrap) return;
  const syms = ['♪','♫','♬','♩','𝄞','♭','♮'];
  for(let i=0;i<18;i++){
    const s = document.createElement('span');
    s.className = 'note';
    s.textContent = syms[Math.floor(Math.random()*syms.length)];
    s.style.left = Math.random()*100 + '%';
    s.style.fontSize = (1+Math.random()*1.6) + 'rem';
    s.style.animationDuration = (11+Math.random()*14) + 's';
    s.style.animationDelay = (-Math.random()*20) + 's';
    wrap.appendChild(s);
  }
})();

/* ============ 3. NAV ACTIVE ============ */
const navLinks = [...document.querySelectorAll('nav a')];
const sections = ['ca-tru','dan-nhi','dan-tranh','thoi-dai-moi'].map(id=>document.getElementById(id));
window.addEventListener('scroll', ()=>{
  let cur = '';
  sections.forEach(sec=>{
    if(sec && sec.getBoundingClientRect().top <= 170) cur = sec.id;
  });
  navLinks.forEach(a=>{
    const href = a.getAttribute('href') || '';
    a.classList.toggle('active', href === '#' + cur);
  });
});

/* ============ 4. ÂM THANH ============ */
let AC = null;
function audioCtx(){
  if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  if(AC.state === 'suspended') AC.resume();
  return AC;
}

function sfxWoodHit(gainVal=0.35, baseFreq=180){
  const c = audioCtx(), now = c.currentTime;
  const o = c.createOscillator(); o.type='sine';
  o.frequency.setValueAtTime(baseFreq, now);
  o.frequency.exponentialRampToValueAtTime(baseFreq*0.55, now+0.16);
  const g = c.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(gainVal, now+0.004);
  g.gain.exponentialRampToValueAtTime(0.001, now+0.2);
  o.connect(g); g.connect(c.destination);
  o.start(now); o.stop(now+0.22);
  const buf = c.createBuffer(1, c.sampleRate*0.12, c.sampleRate);
  const d = buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1) * Math.exp(-i/d.length*4);
  const n = c.createBufferSource(); n.buffer = buf;
  const nf = c.createBiquadFilter(); nf.type='bandpass'; nf.frequency.value=1100;
  const ng = c.createGain(); ng.gain.value = gainVal*0.5;
  n.connect(nf); nf.connect(ng); ng.connect(c.destination);
  n.start(now);
}
function sfxScrape(){
  const c = audioCtx(), now = c.currentTime;
  const buf = c.createBuffer(1, c.sampleRate*0.08, c.sampleRate);
  const d = buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1) * Math.exp(-i/d.length*6);
  const n = c.createBufferSource(); n.buffer = buf;
  const f = c.createBiquadFilter(); f.type='highpass'; f.frequency.value=1400;
  const g = c.createGain();
  g.gain.setValueAtTime(0.18, now);
  g.gain.exponentialRampToValueAtTime(0.001, now+0.09);
  n.connect(f); f.connect(g); g.connect(c.destination);
  n.start(now);
}
function sfxStringPluck(freq){
  const c = audioCtx(), now = c.currentTime;
  const o = c.createOscillator(); o.type='sawtooth'; o.frequency.value=freq;
  const o2 = c.createOscillator(); o2.type='triangle'; o2.frequency.value=freq*2;
  const g2 = c.createGain(); g2.gain.value=0.12;
  const lfo = c.createOscillator(); lfo.frequency.value=6;
  const lg = c.createGain(); lg.gain.value=3;
  lfo.connect(lg); lg.connect(o.frequency);
  const f = c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq*2.4; f.Q.value=1.6;
  const g = c.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.3, now+0.02);
  g.gain.exponentialRampToValueAtTime(0.001, now+1.0);
  o.connect(f); g2.connect(f); f.connect(g); g.connect(c.destination);
  o.start(now); o2.start(now); lfo.start(now);
  o.stop(now+1.05); o2.stop(now+1.05); lfo.stop(now+1.05);
}
function sfxBowScrape(){
  const c = audioCtx(), now = c.currentTime;
  const buf = c.createBuffer(1, c.sampleRate*0.15, c.sampleRate);
  const d = buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1) * Math.exp(-i/d.length*3);
  const n = c.createBufferSource(); n.buffer = buf;
  const f = c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1800; f.Q.value=1;
  const g = c.createGain();
  g.gain.setValueAtTime(0.16, now);
  g.gain.exponentialRampToValueAtTime(0.001, now+0.16);
  n.connect(f); f.connect(g); g.connect(c.destination);
  n.start(now);
}
function playNhiNote(freq, dur){
  const c = audioCtx(), now = c.currentTime;
  const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = freq;
  const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = freq*2;
  const g2 = c.createGain(); g2.gain.value = 0.16; o2.connect(g2);
  const lfo = c.createOscillator(); lfo.frequency.value = 5.5;
  const lg = c.createGain(); lg.gain.value = 4.5;
  lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
  const flt = c.createBiquadFilter();
  flt.type = 'bandpass'; flt.frequency.value = freq*2.4; flt.Q.value = 1.6;
  const gn = c.createGain();
  gn.gain.setValueAtTime(0, now);
  gn.gain.linearRampToValueAtTime(0.26, now+0.045);
  gn.gain.exponentialRampToValueAtTime(0.22, now+dur*0.4);
  gn.gain.exponentialRampToValueAtTime(0.001, now+dur);
  o1.connect(flt); g2.connect(flt); flt.connect(gn); gn.connect(c.destination);
  o1.start(now); o2.start(now); lfo.start(now);
  o1.stop(now+dur+0.05); o2.stop(now+dur+0.05); lfo.stop(now+dur+0.05);
}
function playTranhNote(freq, dur){
  const c = audioCtx(), now = c.currentTime;
  const o1 = c.createOscillator(); o1.type = 'triangle'; o1.frequency.value = freq;
  const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq*2;
  const g2 = c.createGain(); g2.gain.value = 0.3;
  const o3 = c.createOscillator(); o3.type = 'sine'; o3.frequency.value = freq*3;
  const g3 = c.createGain(); g3.gain.value = 0.15;
  const flt = c.createBiquadFilter();
  flt.type = 'highpass'; flt.frequency.value = 200;
  const gn = c.createGain();
  gn.gain.setValueAtTime(0, now);
  gn.gain.linearRampToValueAtTime(0.32, now+0.008);
  gn.gain.exponentialRampToValueAtTime(0.17, now+0.15);
  gn.gain.exponentialRampToValueAtTime(0.001, now+dur);
  o1.connect(flt); o2.connect(g2); g2.connect(flt); o3.connect(g3); g3.connect(flt);
  flt.connect(gn); gn.connect(c.destination);
  o1.start(now); o2.start(now); o3.start(now);
  o1.stop(now+dur+0.05); o2.stop(now+dur+0.05); o3.stop(now+dur+0.05);
}
function playTrongHit(offset, gainPeak, baseFreq){
  const c = audioCtx(), now = c.currentTime + offset;
  const o = c.createOscillator(); o.type='sine';
  o.frequency.setValueAtTime(baseFreq, now);
  o.frequency.exponentialRampToValueAtTime(baseFreq*0.55, now+0.16);
  const g = c.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(gainPeak, now+0.005);
  g.gain.exponentialRampToValueAtTime(0.001, now+0.18);
  o.connect(g); g.connect(c.destination);
  o.start(now); o.stop(now+0.2);
  const buf = c.createBuffer(1, c.sampleRate*0.12, c.sampleRate);
  const d = buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1) * Math.exp(-i/d.length*4);
  const n = c.createBufferSource(); n.buffer = buf;
  const nf = c.createBiquadFilter(); nf.type='bandpass'; nf.frequency.value=1200;
  const ng = c.createGain(); ng.gain.value = gainPeak*0.5;
  n.connect(nf); nf.connect(ng); ng.connect(c.destination);
  n.start(now);
}

function sfxDoorCreak(){
  const c = audioCtx(), now = c.currentTime;
  const o = c.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(140, now);
  o.frequency.exponentialRampToValueAtTime(60, now + 0.9);
  const g = c.createGain();
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(0.18, now + 0.15);
  g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
  const f = c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=380; f.Q.value=2;
  o.connect(f); f.connect(g); g.connect(c.destination);
  o.start(now); o.stop(now + 1.05);
}
function sfxDoorWhoosh(){
  const c = audioCtx(), now = c.currentTime;
  const buf = c.createBuffer(1, c.sampleRate*0.5, c.sampleRate);
  const d = buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1) * Math.exp(-i/d.length*2.2);
  const n = c.createBufferSource(); n.buffer = buf;
  const f = c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=900; f.Q.value=1;
  const g = c.createGain();
  g.gain.setValueAtTime(0.16, now);
  g.gain.exponentialRampToValueAtTime(0.001, now+0.55);
  n.connect(f); f.connect(g); g.connect(c.destination);
  n.start(now);
}
function sfxJourneyChime(doorIndex){
  // âm nhạc cụ đặc trưng (giữ như code cũ nếu bạn đã có playDoorSound)
  const c = audioCtx(), now = c.currentTime;
  if(doorIndex === 1){
    // Ca trù — phách + giọng trầm
    [0, 0.32, 0.64].forEach((t, i)=>{
      const o = c.createOscillator(), g = c.createGain();
      o.type='square'; o.frequency.value = i===0 ? 880 : 660;
      g.gain.setValueAtTime(0.18, now+t);
      g.gain.exponentialRampToValueAtTime(0.001, now+t+0.18);
      o.connect(g); g.connect(c.destination);
      o.start(now+t); o.stop(now+t+0.2);
    });
  } else if(doorIndex === 2){
    // Đàn nhị
    [392, 440].forEach((f, i)=>{
      setTimeout(()=>{
        const o=c.createOscillator(), g=c.createGain();
        o.type='sawtooth'; o.frequency.value=f;
        g.gain.setValueAtTime(0, c.currentTime);
        g.gain.linearRampToValueAtTime(0.22, c.currentTime+0.05);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime+0.9);
        o.connect(g); g.connect(c.destination);
        o.start(); o.stop(c.currentTime+1);
      }, i*220);
    });
  } else if(doorIndex === 3){
    // Đàn tranh
    [523.25, 659.25, 783.99].forEach((f, i)=>{
      setTimeout(()=>{
        const o=c.createOscillator(), g=c.createGain();
        o.type='triangle'; o.frequency.value=f;
        g.gain.setValueAtTime(0, c.currentTime);
        g.gain.linearRampToValueAtTime(0.25, c.currentTime+0.01);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime+1.3);
        o.connect(g); g.connect(c.destination);
        o.start(); o.stop(c.currentTime+1.35);
      }, i*170);
    });
  } else if(doorIndex === 4){
    // Trống dân tộc
    [0, 0.4, 0.8].forEach(t=>{
      const o=c.createOscillator(), g=c.createGain();
      o.type='sine';
      o.frequency.setValueAtTime(150, now+t);
      o.frequency.exponentialRampToValueAtTime(85, now+t+0.16);
      g.gain.setValueAtTime(0.18, now+t);
      g.gain.exponentialRampToValueAtTime(0.001, now+t+0.2);
      o.connect(g); g.connect(c.destination);
      o.start(now+t); o.stop(now+t+0.22);
    });
  }
}

function openJourneyDoor(frameEl, doorIndex){
  if(frameEl.classList.contains('opening')) return;
  frameEl.classList.add('opening');
  sfxDoorCreak();
  setTimeout(()=>sfxDoorWhoosh(), 500);
  sfxJourneyChime(doorIndex);

  const targets = ['#ca-tru', '#dan-nhi', '#dan-tranh', '#thoi-dai-moi'];
  setTimeout(()=>{
    const el = document.querySelector(targets[doorIndex - 1]);
    if(el){
      const header = document.querySelector('header');
      const offset = header ? header.offsetHeight : 0;
      const top = el.getBoundingClientRect().top + window.pageYOffset - offset - 20;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    setTimeout(()=>frameEl.classList.remove('opening'), 1200);
  }, 900);
}
window.openJourneyDoor = openJourneyDoor;



/* ============ 6. 6 GAME TƯƠNG TÁC THEO BƯỚC ============ */
const STEP_CFG = {
  1: { type:'rub',     need:100, labelKey:'lbl_rub',  unitKey:'lbl_pct' },
  2: { type:'tap',     need:6,   labelKey:'lbl_tap',  unitKey:'lbl_hit' },
  3: { type:'tap',     need:3,   labelKey:'lbl_tap',  unitKey:'lbl_hit' },
  4: { type:'tap',     need:2,   labelKey:'lbl_tap',  unitKey:'lbl_hit' },
  5: { type:'strings', need:2,   labelKey:'lbl_str',  unitKey:'lbl_strunit' },
  6: { type:'rub',     need:100, labelKey:'lbl_rub',  unitKey:'lbl_pct' }
};

function renderStepSvg(step, state){
  const sel = state.selected || {};
  const done = state.done || false;
  const rub = state.rubbing || false;
  const strDone = state.stringsDone || [false,false];

  let bodyColor = '#3E2617';
  if(sel[2] === 0) bodyColor = '#5A3E28';
  else if(sel[2] === 1) bodyColor = '#2A1B11';
  else if(sel[2] === 2) bodyColor = '#7A4A2A';

  let headShape = `<path d="M150 42 Q135 22 140 12 Q146 22 150 32 Z" fill="#8B5A34" opacity=".35"/>`;
  if(sel[1] === 0){
    headShape = `<path d="M130 40 Q120 22 128 8 Q134 22 140 32 Q146 22 152 8 Q160 22 152 40 Z" fill="#8B5A34"/>`;
  } else if(sel[1] === 1){
    headShape = `<circle cx="150" cy="24" r="10" fill="#F4E9D8" stroke="#D8A657" stroke-width="1.5"/><circle cx="150" cy="24" r="4" fill="#D8A657"/><circle cx="140" cy="30" r="4" fill="#F4E9D8"/><circle cx="160" cy="30" r="4" fill="#F4E9D8"/>`;
  } else if(sel[1] === 2){
    headShape = `<path d="M138 42 Q120 32 128 22 Q138 16 148 22 Q158 16 168 22 Q176 32 158 42 Z" fill="#8B5A34"/>`;
  } else if(sel[1] === 3){
    headShape = `<path d="M150 42 Q130 30 132 16 Q144 16 150 32 Z" fill="#8B5A34"/>`;
  }

  const hasNeck = step >= 1 && (step > 1 || done);
  const hasBody = step >= 2 && (step > 2 || done);
  const hasSkin = step >= 2 && (step > 2 || done);
  const hasPeg  = step >= 3 && (step > 3 || done);
  const hasBridge = step >= 4 && (step > 4 || done);
  const hasStrings = step >= 5 && (done || strDone[0]);
  const hasStrings2 = step >= 5 && (done || strDone[1]);
  const hasBow = step >= 6 && done;

  let hitAreas = '';
  if(step === 1 && !done){
    hitAreas += `<rect class="hit-area rub-zone" x="120" y="60" width="60" height="220" fill="transparent"><title>Rub back and forth</title></rect>`;
  }
  if(step === 2 && !done){
    hitAreas += `<ellipse class="hit-area tap-zone" cx="150" cy="280" rx="60" ry="55" fill="transparent"><title>Tap the skin</title></ellipse>`;
  }
  if(step === 3 && !done){
    hitAreas += `<rect class="hit-area tap-zone" x="130" y="150" width="40" height="180" fill="transparent"><title>Tap the body</title></rect>`;
  }
  if(step === 4 && !done){
    hitAreas += `<ellipse class="hit-area tap-zone" cx="150" cy="280" rx="60" ry="55" fill="transparent"><title>Tap the skin</title></ellipse>`;
  }
  if(step === 5 && !done){
    if(!strDone[0]) hitAreas += `<line class="hit-area string-zone" data-string="0" x1="146" y1="86" x2="146" y2="252" stroke="transparent" stroke-width="24" stroke-linecap="round"><title>Click inner string</title></line>`;
    if(!strDone[1]) hitAreas += `<line class="hit-area string-zone" data-string="1" x1="154" y1="86" x2="154" y2="252" stroke="transparent" stroke-width="24" stroke-linecap="round"><title>Click outer string</title></line>`;
  }
  if(step === 6 && !done){
    hitAreas += `<path class="hit-area rub-zone" d="M40 170 Q150 140 260 175" fill="none" stroke="transparent" stroke-width="50" stroke-linecap="round"><title>Rub the bow</title></path>`;
  }

  return `
    <svg viewBox="0 0 300 400" aria-label="Đàn nhị">
      <defs>
        <linearGradient id="wg${step}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#8B5A34"/><stop offset=".5" stop-color="#6C3925"/><stop offset="1" stop-color="#492F1F"/>
        </linearGradient>
        <linearGradient id="sg${step}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#F2E3C8"/><stop offset="1" stop-color="#C9A87C"/>
        </linearGradient>
      </defs>
      ${hasBody ? `<ellipse cx="150" cy="290" rx="56" ry="62" fill="${bodyColor}" stroke="#1A0F08" stroke-width="3"/><ellipse cx="150" cy="290" rx="40" ry="44" fill="none" stroke="#2A1B11" stroke-width="2" opacity=".5"/>` : ''}
      ${hasNeck ? `<rect x="140" y="40" width="20" height="240" rx="9" fill="url(#wg${step})" ${rub?'opacity="0.8"':''}/>${headShape}` : `<rect x="140" y="40" width="20" height="240" rx="9" fill="url(#wg${step})" opacity=".25"/>`}
      ${hasPeg ? `<rect x="122" y="52" width="34" height="8" rx="4" fill="#B4946B"/><circle cx="122" cy="56" r="6" fill="#D8A657"/><rect x="144" y="74" width="34" height="8" rx="4" fill="#B4946B"/><circle cx="178" cy="78" r="6" fill="#D8A657"/>` : ''}
      ${hasSkin ? `<ellipse cx="150" cy="272" rx="50" ry="46" fill="url(#sg${step})" stroke="#8B5A34" stroke-width="2"/><ellipse cx="150" cy="272" rx="32" ry="29" fill="none" stroke="#B4946B" stroke-width="1.2" opacity=".7"/>` : ''}
      ${hasBridge ? `<rect x="138" y="252" width="24" height="7" rx="3" fill="#492F1F"/><rect x="142" y="244" width="16" height="4" rx="2" fill="#6C3925"/>` : ''}
      ${hasStrings ? `<line x1="146" y1="86" x2="146" y2="252" stroke="#E9D5B4" stroke-width="2.2"/>` : ''}
      ${hasStrings2 ? `<line x1="154" y1="86" x2="154" y2="252" stroke="#E9D5B4" stroke-width="2.2"/>` : ''}
      ${hasBow ? `<path d="M40 170 Q150 140 260 175" fill="none" stroke="#B4946B" stroke-width="4" stroke-linecap="round"/><line x1="42" y1="174" x2="258" y2="179" stroke="#F2E3C8" stroke-width="1.6"/>` : ''}
      ${hitAreas}
    </svg>`;
}

function initStepGames(){
  document.querySelectorAll('.cg-card').forEach(card=>{
    const step = parseInt(card.dataset.step, 10);
    const cfg = STEP_CFG[step];
    const state = { selected:{}, done:false, progress:0, hits:0, stringsDone:[false,false], rubbing:false };

    const optsWrap = card.querySelector('.cg-options');
    const svgWrap  = card.querySelector('.cg-svg-wrap');
    const progEl   = card.querySelector('.cg-progress i');
    const progLbl  = card.querySelector('.cg-progress-label');
    const btn      = card.querySelector('.cg-btn-action');
    const resetBtn = card.querySelector('.cg-reset');

    // Lấy danh sách option keys (từ data-i18n-options)
    const keys = (optsWrap.getAttribute('data-i18n-options') || '').split(',').map(s=>s.trim()).filter(Boolean);

    // wire option wrapper -> state
    optsWrap._onSelect = (idx)=>{
      if(state.done) return;
      state.selected[step] = idx;
      sfxWoodHit(0.18, 220);
      renderSvg();
    };
    optsWrap._selectedIdx = undefined;
    optsWrap._locked = false;

    function renderOptions(){
      // reset cache để render lại theo ngôn ngữ
      optsWrap.dataset.lang = '';
      optsWrap.innerHTML = '';
      if(keys.length === 0) return;
      // call renderStepOptions từ i18n.js
      if(typeof renderStepOptions === 'function'){
        optsWrap._selectedIdx = state.selected[step];
        renderStepOptions(optsWrap, keys);
      }
    }

    function renderSvg(){
      svgWrap.innerHTML = renderStepSvg(step, state);
      bindHits();
    }
    function bindHits(){
      svgWrap.querySelectorAll('.rub-zone').forEach(el=>{
        el.addEventListener('mousedown', e=>{
          e.preventDefault();
          state.rubbing = true;
          el.classList.add('rubbing');
          sfxScrape();
          bumpProgress(7);
        });
        el.addEventListener('mousemove', ()=>{ if(state.rubbing) bumpProgress(3); });
        const end = ()=>{ state.rubbing = false; el.classList.remove('rubbing'); };
        el.addEventListener('mouseup', end);
        el.addEventListener('mouseleave', end);
        el.addEventListener('touchstart', e=>{
          e.preventDefault();
          state.rubbing = true;
          sfxScrape();
          bumpProgress(7);
        });
        el.addEventListener('touchmove', e=>{ e.preventDefault(); if(state.rubbing) bumpProgress(3); });
        el.addEventListener('touchend', end);
      });
      svgWrap.querySelectorAll('.tap-zone').forEach(el=>{
        el.addEventListener('click', ()=>{ if(!state.done) bumpHits(); });
      });
      svgWrap.querySelectorAll('.string-zone').forEach(el=>{
        el.addEventListener('click', ()=>{
          if(state.done) return;
          const idx = parseInt(el.dataset.string, 10);
          if(state.stringsDone[idx]) return;
          state.stringsDone[idx] = true;
          sfxStringPluck(idx === 0 ? 392 : 659.25);
          updateProgressUI();
          renderSvg();
          if(state.stringsDone[0] && state.stringsDone[1]) complete();
        });
      });
    }

    function bumpProgress(delta){
      if(state.done) return;
      state.progress = Math.min(cfg.need, state.progress + delta);
      if(Math.random() < 0.5) sfxScrape();
      updateProgressUI();
      if(state.progress >= cfg.need) complete();
    }
    function bumpHits(){
      if(state.done) return;
      state.hits++;
      if(step === 2 || step === 3) sfxWoodHit(0.35, step === 2 ? 160 : 190);
      else if(step === 4) sfxWoodHit(0.28, 220);
      updateProgressUI();
      if(state.hits >= cfg.need) complete();
    }

    function updateProgressUI(){
      let pct = 0, lbl = '';
      const lKey = cfg.labelKey ? t(cfg.labelKey) : '';
      if(cfg.type === 'rub'){
        pct = Math.round(state.progress / cfg.need * 100);
        lbl = `${lKey}: ${pct}%`;
      } else if(cfg.type === 'tap'){
        pct = Math.round(state.hits / cfg.need * 100);
        lbl = `${lKey}: ${state.hits} / ${cfg.need}`;
      } else if(cfg.type === 'strings'){
        const n = state.stringsDone.filter(Boolean).length;
        pct = Math.round(n / cfg.need * 100);
        lbl = `${lKey}: ${n} / ${cfg.need}`;
      }
      progEl.style.width = pct + '%';
      progLbl.textContent = lbl;
      btn.disabled = pct < 100;
    }

    function complete(){
      if(state.done) return;
      state.done = true;
      state.rubbing = false;
      progEl.style.width = '100%';
      if(step === 5){
        sfxStringPluck(392);
        setTimeout(()=>sfxStringPluck(659.25), 180);
      } else if(step === 6){
        sfxBowScrape();
        setTimeout(()=>sfxBowScrape(), 150);
      } else {
        sfxWoodHit(0.4, 140);
      }
      renderSvg();
      btn.disabled = true;
      card.classList.add('completed');
    }

    btn.onclick = ()=>{
      if(keys.length > 0 && state.selected[step] === undefined) return;
      complete();
    };
    resetBtn.onclick = ()=>{
      state.done = false;
      state.progress = 0;
      state.hits = 0;
      state.stringsDone = [false,false];
      state.rubbing = false;
      card.classList.remove('completed');
      updateProgressUI();
      renderSvg();
    };

    // Lưu để refresh khi đổi ngôn ngữ
    card._state = state;
    card._renderOptions = renderOptions;
    card._updateProgressUI = updateProgressUI;

    renderOptions();
    renderSvg();
    updateProgressUI();
  });
}

window._refreshStepGames = ()=>{
  document.querySelectorAll('.cg-card').forEach(card=>{
    if(card._renderOptions) card._renderOptions();
    if(card._updateProgressUI) card._updateProgressUI();
  });
};

/* ============ 7. POLL ============ */
const POLL_OPTIONS = ['poll_o1','poll_o2','poll_o3','poll_o4','poll_o5'];
let pollVotes = JSON.parse(localStorage.getItem('pollVotes') || 'null') || [12, 8, 15, 6, 9];
let pollChoice = localStorage.getItem('pollChoice') || null;
function renderPoll(){
  const list = document.getElementById('pollList');
  const btn = document.getElementById('pollBtn');
  const total = document.getElementById('pollTotal');
  if(!list) return;
  const sum = pollVotes.reduce((a,b)=>a+b,0);
  list.innerHTML = '';
  POLL_OPTIONS.forEach((key, i)=>{
    const row = document.createElement('label');
    row.className = 'poll-row' + (String(pollChoice) === String(i) ? ' chosen' : '');
    const pct = sum ? Math.round(pollVotes[i]/sum*100) : 0;
    row.innerHTML = `
      <input type="radio" name="poll" value="${i}" ${String(pollChoice) === String(i) ? 'checked' : ''} ${pollChoice !== null ? 'disabled' : ''}>
      <span class="poll-label">${t(key)}</span>
      <span class="poll-bar"><i style="width:${pollChoice !== null ? pct : 0}%"></i></span>
      <span class="poll-pct">${pollChoice !== null ? pct + '%' : ''}</span>`;
    row.querySelector('input').addEventListener('change', ()=>{
      if(pollChoice !== null) return;
      btn.disabled = false;
      list.querySelectorAll('.poll-row').forEach(r=>r.classList.remove('chosen'));
      row.classList.add('chosen');
    });
    list.appendChild(row);
  });
  btn.textContent = pollChoice !== null ? t('poll_btn_done') : t('poll_btn');
  btn.disabled = pollChoice === null;
  total.textContent = t('poll_total').replace('{n}', sum);
}
function initPoll(){
  const btn = document.getElementById('pollBtn');
  if(!btn) return;
  btn.addEventListener('click', ()=>{
    if(pollChoice !== null) return;
    const checked = document.querySelector('input[name="poll"]:checked');
    if(!checked) return;
    pollChoice = parseInt(checked.value);
    pollVotes[pollChoice]++;
    localStorage.setItem('pollVotes', JSON.stringify(pollVotes));
    localStorage.setItem('pollChoice', pollChoice);
    renderPoll();
  });
  renderPoll();
}

/* ============ 8. COMMENTS ============ */
let comments = JSON.parse(localStorage.getItem('comments') || 'null');
if(!comments){
  comments = [
    { name:'Minh Anh', text:'Đọc bài mà muốn đến ngay Bích Câu học thử. Cảm ơn nhóm!', time:'2h', seed:1 },
    { name:'Hữu Đạt', text:'Game chế tác đàn nhị hay quá, làm xong mới hiểu nghề này khó nhường nào.', time:'5h', seed:2 },
    { name:'Thu Trang', text:'Bài viết truyền cảm hứng lắm. Ủng hộ các nghệ sĩ trẻ như Phú An!', time:'1d', seed:3 }
  ];
}
function renderComments(){
  const list = document.getElementById('commentList');
  const count = document.getElementById('cCount');
  if(!list) return;
  if(!comments.length){
    list.innerHTML = `<p class="cmt-empty">${t('cmt_empty')}</p>`;
    if(count) count.textContent = t('cmt_count').replace('{n}', 0);
    return;
  }
  list.innerHTML = '';
  comments.forEach(c=>{
    let name = c.name, text = c.text, time = c.time;
    if(c.seed === 1){ name = t('cmt_seed1_name'); text = t('cmt_seed1_text'); }
    if(c.seed === 2){ name = t('cmt_seed2_name'); text = t('cmt_seed2_text'); }
    if(c.seed === 3){ name = t('cmt_seed3_name'); text = t('cmt_seed3_text'); }
    if(time === '2h') time = t('cmt_2h');
    else if(time === '5h') time = t('cmt_5h');
    else if(time === '1d') time = t('cmt_1d');
    else if(time === 'now') time = t('cmt_just_now');
    const item = document.createElement('div');
    item.className = 'cmt-item';
    item.innerHTML = `<div class="cmt-head"><b>${name || t('cmt_anon')}</b><span>${time}</span></div><p>${text}</p>`;
    list.appendChild(item);
  });
  if(count) count.textContent = t('cmt_count').replace('{n}', comments.length);
}
function initComments(){
  const send = document.getElementById('cSend');
  if(!send) return;
  send.addEventListener('click', ()=>{
    const nameEl = document.getElementById('cName');
    const textEl = document.getElementById('cText');
    const text = textEl.value.trim();
    if(!text) return;
    comments.unshift({ name: nameEl.value.trim() || t('cmt_anon'), text, time:'now' });
    localStorage.setItem('comments', JSON.stringify(comments));
    nameEl.value = '';
    textEl.value = '';
    renderComments();
  });
  renderComments();
}

/* ============ 9. INIT ============ */
function initAll(){
  initStepGames();
  initPoll();
  initComments();
  applyI18N();
  initClosingGallery(); 
}
document.addEventListener('DOMContentLoaded', initAll);

window._onLangChange = ()=>{
  renderPoll();
  renderComments();
  if(typeof window._refreshStepGames === 'function') window._refreshStepGames();
};
/* ============================================================
   MASTHEAD — NỐT NHẠC BAY NỀN + PARALLAX NHE KHI DI CHUOT
   ============================================================ */
(function initMasthead(){
  // 1) Tạo nốt nhạc bay nền
  const wrap = document.getElementById('heroNotes');
  if(wrap && !wrap.children.length){
    const syms = ['♪','♫','♬','♩','𝄞','♭','♮'];
    for(let i = 0; i < 18; i++){
      const s = document.createElement('span');
      s.className = 'note';
      s.textContent = syms[Math.floor(Math.random() * syms.length)];
      s.style.left = Math.random() * 100 + '%';
      s.style.fontSize = (1 + Math.random() * 1.6) + 'rem';
      s.style.animationDuration = (11 + Math.random() * 14) + 's';
      s.style.animationDelay = (-Math.random() * 20) + 's';
      wrap.appendChild(s);
    }
  }

  // 2) Parallax nhẹ cho 4 ảnh khi di chuột (tạo cảm giác nổi khối)
  const gallery = document.querySelector('.masthead .gallery-4');
  if(!gallery) return;
  const items = [...gallery.querySelectorAll('.item-img')];

  gallery.addEventListener('mousemove', (e)=>{
    const r = gallery.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width  - 0.5;
    const y = (e.clientY - r.top)  / r.height - 0.5;
    items.forEach((img, i)=>{
      const depth = (i % 2 === 0 ? 1 : -1) * 6;
      img.style.transform =
        `translate(${x * depth}px, ${y * depth}px)`;
    });
  });

  gallery.addEventListener('mouseleave', ()=>{
    items.forEach(img=>{ img.style.transform = ''; });
  });
})();
/* ============================================================
   DẢI KHUÔNG NHẠC — SINH NỐT NHẠC CHẠY TRÊN KHUÔNG
   ============================================================ */
function initMusicStaff(){
  let wrap = document.getElementById('staffNotes');

  // Nếu thiếu thẻ #staffNotes → tự tạo dải khuông sau masthead
  if(!wrap){
    const masthead = document.querySelector('.masthead');
    if(!masthead) return;
    const div = document.createElement('div');
    div.className = 'music-staff';
    div.setAttribute('aria-hidden','true');
    div.innerHTML = `
      <div class="staff-lines">
        <span></span><span></span><span></span><span></span><span></span>
      </div>
      <div class="staff-notes" id="staffNotes"></div>`;
    masthead.insertAdjacentElement('afterend', div);
    wrap = document.getElementById('staffNotes');
  }

  if(!wrap || wrap.children.length) return;

  const syms = ['♪','♫','♬','♩','♭','♮','𝄞'];
  const count = window.innerWidth < 640 ? 12 : 22;

  // 5 mức dọc nằm trong lòng 5 dòng kẻ, không tràn mép
  const levels = ['32%','40%','50%','60%','68%'];

  for(let i = 0; i < count; i++){
    const s = document.createElement('span');
    s.className = 'sn' + (i % 2 === 0 ? ' bob' : '');
    s.textContent = syms[Math.floor(Math.random() * syms.length)];

    s.style.top = levels[Math.floor(Math.random() * levels.length)];

    // Tốc độ + độ trễ âm để thấy nốt rải khắp dải ngay từ đầu
    const dur   = (9 + Math.random() * 9).toFixed(2);
    const delay = (-Math.random() * parseFloat(dur)).toFixed(2);
    s.style.animationDuration = dur + 's';
    s.style.animationDelay    = delay + 's';

    s.style.fontSize = (0.95 + Math.random() * 0.45).toFixed(2) + 'rem';
    s.style.opacity  = (0.7 + Math.random() * 0.3).toFixed(2);

    wrap.appendChild(s);
  }
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', initMusicStaff);
} else {
  initMusicStaff();
}
/* ==================== BẢN ĐỒ 4 CÁNH CỬA ==================== */
(function initFolkMapLayout() {
  const targetSections = {
    1: '#ca-tru',
    2: '#dan-nhi',
    3: '#dan-tranh',
    4: '#thoi-dai-moi'
  };

  window.triggerMapDoor = function (doorId) {
    const id = Number(doorId);
    const sel = targetSections[id];
    if (sel) {
      const el = document.querySelector(sel);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      }
    }
  };
})();
/* ============================================================
   LIGHTBOX — BẤM ẢNH PHÓNG TO (MỌI ẢNH TRÊN TRANG)
   ============================================================ */
(function initLightbox(){
  // Tạo khung lightbox nếu chưa có
  let lb = document.getElementById('lightbox');
  if(!lb){
    lb = document.createElement('div');
    lb.id = 'lightbox';
    lb.setAttribute('aria-hidden', 'true');
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-label', 'Xem ảnh phóng to');
    lb.innerHTML = '<button class="lb-close" aria-label="Đóng">✕</button><img src="" alt="">';
    document.body.appendChild(lb);
  }

  const lbImg   = lb.querySelector('img');
  const lbClose = lb.querySelector('.lb-close');

  // Bỏ qua ảnh nhỏ/icon/logo — chỉ bật cho ảnh nội dung
  const SKIP_SELECTOR = '.brand-logo img, .fm-prop img, .door-svg img, .music-btn img';

  document.addEventListener('click', (e) => {
    const img = e.target.closest('img');
    if(!img || !img.src) return;
    if(img.closest(SKIP_SELECTOR)) return;
    // Ảnh quá nhỏ (< 60px) thì bỏ qua
    if(img.naturalWidth < 60 || img.naturalHeight < 60) return;

    if(img.closest('a')) e.preventDefault();

    lbImg.src = img.src;
    lbImg.alt = img.alt || '';
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  });

  function closeLb(){
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(()=>{ lbImg.src = ''; }, 300);
  }

  lbClose.addEventListener('click', (e) => { e.stopPropagation(); closeLb(); });
  lb.addEventListener('click', (e) => { if(e.target === lb) closeLb(); });
  lbImg.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && lb.classList.contains('open')) closeLb();
  });
})();
/* ============================================================
   CLOSING GALLERY — 8 ẢNH XOAY VÒNG 3D
   ============================================================ */
(function(){
  function boot(){
    const gallery = document.getElementById('closingGallery');
    if (!gallery) return;
    if (gallery.dataset.inited) return;
    gallery.dataset.inited = '1';

    const cards = [...gallery.querySelectorAll('.cg-card-wrap')];
    const dotsWrap = document.getElementById('cgDots');
    if (cards.length < 2 || !dotsWrap) return;

    let current = 0;
    const dots = [];

    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'cg-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Ảnh ' + (i + 1));
      dot.addEventListener('click', () => { goTo(i); resetTimer(); });
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function updatePositions(){
      const n = cards.length;
      cards.forEach((card, i) => {
        card.classList.remove(
          'pos-center','pos-left-1','pos-right-1',
          'pos-left-2','pos-right-2',
          'pos-left-3','pos-right-3','pos-far'
        );
        let d = (i - current + n) % n;
        if (d > n / 2) d -= n;

        if (d === 0)        card.classList.add('pos-center');
        else if (d === -1)  card.classList.add('pos-left-1');
        else if (d === 1)   card.classList.add('pos-right-1');
        else if (d === -2)  card.classList.add('pos-left-2');
        else if (d === 2)   card.classList.add('pos-right-2');
        else if (d === -3)  card.classList.add('pos-left-3');
        else if (d === 3)   card.classList.add('pos-right-3');
        else                card.classList.add('pos-far');
      });
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    function goTo(idx){
      current = (idx + cards.length) % cards.length;
      updatePositions();
    }

    let timer = setInterval(() => goTo(current + 1), 3800);

    function resetTimer(){
      clearInterval(timer);
      timer = setInterval(() => goTo(current + 1), 3800);
    }

    gallery.addEventListener('mouseenter', () => clearInterval(timer));
    gallery.addEventListener('mouseleave', resetTimer);

    const btnPrev = document.getElementById('cgPrev');
    const btnNext = document.getElementById('cgNext');
    if (btnPrev) btnPrev.addEventListener('click', () => { goTo(current - 1); resetTimer(); });
    if (btnNext) btnNext.addEventListener('click', () => { goTo(current + 1); resetTimer(); });

    cards.forEach(card => {
      card.addEventListener('click', () => {
        if (card.classList.contains('pos-center')) {
          const img = card.querySelector('img');
          const lb = document.getElementById('lightbox');
          if (lb && img) {
            lb.querySelector('img').src = img.src;
            lb.querySelector('img').alt = img.alt || '';
            lb.classList.add('open');
            lb.setAttribute('aria-hidden','false');
            document.body.style.overflow = 'hidden';
          }
        } else {
          const idx = parseInt(card.dataset.index, 10);
          if (!isNaN(idx)) { goTo(idx); resetTimer(); }
        }
      });
    });

    let touchStartX = 0;
    gallery.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    }, {passive:true});
    gallery.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) {
        if (dx < 0) goTo(current + 1);
        else goTo(current - 1);
        resetTimer();
      }
    }, {passive:true});

    updatePositions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
