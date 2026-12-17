/* ============================================================
   MAIN — Logic trang chính
   ============================================================ */

/* ============ 1. NHẠC NỀN (file local) ============ */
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
    mBtn.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>`;
  } else {
    mLabel.textContent = t('music_label');
    mBtn.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>`;
  }
}
function playTrack(i){
  curTrack = i;
  audio.src = TRACKS[i].src;
  audio.loop = true;
  audio.play().then(updateMusicUI).catch(()=>{
    // File chưa có → vẫn cập nhật UI để người dùng biết
    updateMusicUI();
  });
}
let lastMusicClick = 0;
mBtn.addEventListener('click', ()=>{
  const now = Date.now();
  if(now - lastMusicClick < 3500 && !audio.paused){
    // Đổi bài
    playTrack((curTrack + 1) % TRACKS.length);
  } else {
    if(audio.paused){
      playTrack(curTrack < 0 ? 0 : curTrack);
    } else {
      audio.pause();
      updateMusicUI();
    }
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

/* ============ 3. REVEAL + NAV ACTIVE ============ */
const io = new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  });
},{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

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

/* ============ 4. ÂM THANH MỞ CỬA ============ */
let ac = null;
function getCtx(){
  if(!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  return ac;
}

/* 4 kiểu âm thanh khác nhau cho 4 cửa */
function playDoorSound(doorIndex){
  const c = getCtx();
  const now = c.currentTime;
  if(doorIndex === 1){
    // CA TRÙ — giọng hát trầm, tiếng phách đều
    // Phách gõ 3 nhịp
    [0, 0.35, 0.7].forEach((offset, i)=>{
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'square';
      osc.frequency.value = i===0 ? 880 : 660;
      g.gain.setValueAtTime(0.22, now+offset);
      g.gain.exponentialRampToValueAtTime(0.001, now+offset+0.18);
      osc.connect(g); g.connect(c.destination);
      osc.start(now+offset); osc.stop(now+offset+0.2);
    });
    // Giọng "a" trầm (sine + vibrato)
    const voice = c.createOscillator();
    voice.type = 'sine';
    voice.frequency.setValueAtTime(220, now);
    voice.frequency.linearRampToValueAtTime(240, now+0.8);
    const vg = c.createGain();
    vg.gain.setValueAtTime(0, now);
    vg.gain.linearRampToValueAtTime(0.14, now+0.15);
    vg.gain.exponentialRampToValueAtTime(0.001, now+1.1);
    voice.connect(vg); vg.connect(c.destination);
    voice.start(now); voice.stop(now+1.15);
  }
  else if(doorIndex === 2){
    // ĐÀN NHỊ — tiếng kéo vĩ đặc trưng
    playNhiNote(392, 0.9);
    setTimeout(()=>playNhiNote(440, 0.8), 250);
  }
  else if(doorIndex === 3){
    // ĐÀN TRANH — gảy 3 nốt ngũ cung trong trẻo
    [523.25, 659.25, 783.99].forEach((freq, i)=>{
      setTimeout(()=>playTranhNote(freq, 1.2), i*180);
    });
  }
  else if(doorIndex === 4){
    // THỜI ĐẠI MỚI — hòa trộn đàn bầu + synth
    // Đàn bầu (sine + bend)
    const ob = c.createOscillator();
    ob.type = 'sine';
    ob.frequency.setValueAtTime(330, now);
    ob.frequency.linearRampToValueAtTime(392, now+0.3);
    ob.frequency.linearRampToValueAtTime(330, now+0.6);
    const gb = c.createGain();
    gb.gain.setValueAtTime(0, now);
    gb.gain.linearRampToValueAtTime(0.2, now+0.08);
    gb.gain.exponentialRampToValueAtTime(0.001, now+1.0);
    ob.connect(gb); gb.connect(c.destination);
    ob.start(now); ob.stop(now+1.05);
    // Synth pad
    setTimeout(()=>{
      const os = c.createOscillator();
      os.type = 'sawtooth';
      os.frequency.value = 196;
      const flt = c.createBiquadFilter();
      flt.type = 'lowpass'; flt.frequency.value = 800;
      const gs = c.createGain();
      gs.gain.setValueAtTime(0, c.currentTime);
      gs.gain.linearRampToValueAtTime(0.12, c.currentTime+0.3);
      gs.gain.exponentialRampToValueAtTime(0.001, c.currentTime+1.4);
      os.connect(flt); flt.connect(gs); gs.connect(c.destination);
      os.start(); os.stop(c.currentTime+1.5);
    }, 400);
  }
}

/* Hàm âm thanh đàn nhị dùng chung */
function playNhiNote(freq, dur){
  const c = getCtx(), now = c.currentTime;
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
  gn.gain.linearRampToValueAtTime(0.28, now+0.045);
  gn.gain.exponentialRampToValueAtTime(0.24, now+dur*0.4);
  gn.gain.exponentialRampToValueAtTime(0.001, now+dur);
  o1.connect(flt); g2.connect(flt); flt.connect(gn); gn.connect(c.destination);
  o1.start(now); o2.start(now); lfo.start(now);
  o1.stop(now+dur+0.05); o2.stop(now+dur+0.05); lfo.stop(now+dur+0.05);
}

/* Hàm âm thanh đàn tranh dùng chung */
function playTranhNote(freq, dur){
  const c = getCtx(), now = c.currentTime;
  // Âm chính (tam giác)
  const o1 = c.createOscillator(); o1.type = 'triangle'; o1.frequency.value = freq;
  // Hài âm cao (sine)
  const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq*2;
  const g2 = c.createGain(); g2.gain.value = 0.3;
  // Hài âm cao nữa
  const o3 = c.createOscillator(); o3.type = 'sine'; o3.frequency.value = freq*3;
  const g3 = c.createGain(); g3.gain.value = 0.15;
  // Bộ lọc + envelope — âm đàn tranh: attack nhanh, decay dài
  const flt = c.createBiquadFilter();
  flt.type = 'highpass'; flt.frequency.value = 200;
  const gn = c.createGain();
  gn.gain.setValueAtTime(0, now);
  gn.gain.linearRampToValueAtTime(0.35, now+0.008);
  gn.gain.exponentialRampToValueAtTime(0.18, now+0.15);
  gn.gain.exponentialRampToValueAtTime(0.001, now+dur);
  o1.connect(flt); o2.connect(g2); g2.connect(flt); o3.connect(g3); g3.connect(flt);
  flt.connect(gn); gn.connect(c.destination);
  o1.start(now); o2.start(now); o3.start(now);
  o1.stop(now+dur+0.05); o2.stop(now+dur+0.05); o3.stop(now+dur+0.05);
}

/* ============ 5. MỞ CỬA ============ */
function openDoor(n){
  const doors = document.querySelectorAll('.door');
  const door = doors[n-1];
  if(!door || door.classList.contains('opening')) return;
  // Phát âm thanh đặc trưng của cửa
  playDoorSound(n);
  // Hiệu ứng mở cửa
  door.classList.add('opening');
  // Sau khi cửa mở xong → cuộn tới section
  const targets = ['#ca-tru','#dan-nhi','#dan-tranh','#thoi-dai-moi'];
  setTimeout(()=>{
    const el = document.querySelector(targets[n-1]);
    if(el){
      const top = el.getBoundingClientRect().top + window.pageYOffset - 84;
      window.scrollTo({ top, behavior:'smooth' });
    }
    // Reset cửa sau khi cuộn
    setTimeout(()=>door.classList.remove('opening'), 1200);
  }, 900);
}
window.openDoor = openDoor;

/* ============ 6. GAME 1: TỰ TAY LÀM CÂY ĐÀN NHỊ (6 bước mới) ============ */
const CRAFT_GAME = {
  currentStep: 0,
  doneSteps: new Set(),
  selected: null,
  progress: 0,
  steps: [
    { id:1, i18nTitle:'cg_step1_t', i18nHint:'cg_step1_hint',
      options:['cg_step1_opt1','cg_step1_opt2','cg_step1_opt3','cg_step1_opt4'],
      action:'cg_step1_action', done:'cg_step1_done',
      requireSelect:true, requireAction:true, rub:true },
    { id:2, i18nTitle:'cg_step2_t', i18nHint:'cg_step2_hint',
      options:['cg_step2_opt1','cg_step2_opt2','cg_step2_opt3'],
      action:'cg_step2_action', done:'cg_step2_done',
      requireSelect:true, requireAction:true },
    { id:3, i18nTitle:'cg_step3_t', i18nHint:'cg_step3_hint',
      options:[], action:'cg_step3_action', done:'cg_step3_done',
      requireSelect:false, requireAction:true },
    { id:4, i18nTitle:'cg_step4_t', i18nHint:'cg_step4_hint',
      options:[], action:'cg_step4_action', done:'cg_step4_done',
      requireSelect:false, requireAction:true },
    { id:5, i18nTitle:'cg_step5_t', i18nHint:'cg_step5_hint',
      options:[], action:'cg_step5_action', done:'cg_step5_done',
      requireSelect:false, requireAction:true },
    { id:6, i18nTitle:'cg_step6_t', i18nHint:'cg_step6_hint',
      options:[], action:'cg_step6_action', done:'cg_step6_done',
      requireSelect:false, requireAction:true }
  ]
};

/* Vẽ đàn nhị SVG theo trạng thái bước */
function renderNhiSvg(){
  const wrap = document.getElementById('cgSvgWrap');
  if(!wrap) return;
  const done = CRAFT_GAME.doneSteps;
  const hasNeck = done.has(1);
  const hasBody = done.has(2);
  const hasSkin = done.has(2);
  const hasPeg = done.has(3);
  const hasBase = done.has(3);
  const hasBridge = done.has(4);
  const hasStrings = done.has(5);
  const hasBow = done.has(6);

  // Màu đầu cần theo lựa chọn bước 1
  let headShape = '';
  const sel1 = CRAFT_GAME.selected?.step1;
  if(sel1 === 'cg_step1_opt1'){
    // Hình thỏ — 2 tai nhọn
    headShape = `<path d="M130 40 Q120 22 128 8 Q134 22 140 32 Q146 22 152 8 Q160 22 152 40 Z" fill="#8B5A34"/>`;
  } else if(sel1 === 'cg_step1_opt2'){
    // Hoa mai — 5 cánh hoa nhỏ
    headShape = `
      <circle cx="150" cy="24" r="10" fill="#F4E9D8" stroke="#D8A657" stroke-width="1.5"/>
      <circle cx="150" cy="24" r="4" fill="#D8A657"/>
      <circle cx="140" cy="30" r="4" fill="#F4E9D8"/>
      <circle cx="160" cy="30" r="4" fill="#F4E9D8"/>`;
  } else if(sel1 === 'cg_step1_opt3'){
    // Đám mây — cong tròn
    headShape = `<path d="M138 42 Q120 32 128 22 Q138 16 148 22 Q158 16 168 22 Q176 32 158 42 Z" fill="#8B5A34"/>`;
  } else if(sel1 === 'cg_step1_opt4'){
    // Đầu cong đơn giản
    headShape = `<path d="M150 42 Q130 30 132 16 Q144 16 150 32 Z" fill="#8B5A34"/>`;
  } else {
    headShape = `<path d="M150 42 Q135 22 140 12 Q146 22 150 32 Z" fill="#8B5A34" opacity=".3"/>`;
  }

  // Màu gỗ bầu theo bước 2
  let bodyColor = '#3E2617';
  const sel2 = CRAFT_GAME.selected?.step2;
  if(sel2 === 'cg_step2_opt1') bodyColor = '#5A3E28';       // trắc
  else if(sel2 === 'cg_step2_opt2') bodyColor = '#2A1B11';  // mun
  else if(sel2 === 'cg_step2_opt3') bodyColor = '#7A4A2A';  // cẩm lai

  wrap.innerHTML = `
    <svg viewBox="0 0 300 400" aria-label="Đàn nhị">
      <defs>
        <linearGradient id="wg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#8B5A34"/>
          <stop offset=".5" stop-color="#6C3925"/>
          <stop offset="1" stop-color="#492F1F"/>
        </linearGradient>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#F2E3C8"/>
          <stop offset="1" stop-color="#C9A87C"/>
        </linearGradient>
      </defs>
      ${hasBody ? `
        <ellipse cx="150" cy="290" rx="56" ry="62" fill="${bodyColor}" stroke="#1A0F08" stroke-width="3"/>
        <ellipse cx="150" cy="290" rx="40" ry="44" fill="none" stroke="#2A1B11" stroke-width="2" opacity=".5"/>
      ` : ''}
      ${hasBase ? `
        <rect x="140" y="340" width="40" height="8" rx="3" fill="#492F1F"/>
        <rect x="146" y="336" width="28" height="5" rx="2" fill="#6C3925"/>
      ` : ''}
      ${hasNeck ? `
        <rect x="140" y="40" width="20" height="240" rx="9" fill="url(#wg)"/>
        ${headShape}
      ` : `
        <rect x="140" y="40" width="20" height="240" rx="9" fill="url(#wg)" opacity=".25"/>
      `}
      ${hasPeg ? `
        <rect x="122" y="52" width="34" height="8" rx="4" fill="#B4946B"/>
        <circle cx="122" cy="56" r="6" fill="#D8A657"/>
        <rect x="144" y="74" width="34" height="8" rx="4" fill="#B4946B"/>
        <circle cx="178" cy="78" r="6" fill="#D8A657"/>
      ` : ''}
      ${hasSkin ? `
        <ellipse cx="150" cy="272" rx="50" ry="46" fill="url(#sg)" stroke="#8B5A34" stroke-width="2"/>
        <ellipse cx="150" cy="272" rx="32" ry="29" fill="none" stroke="#B4946B" stroke-width="1.2" opacity=".7"/>
      ` : ''}
      ${hasBridge ? `
        <rect x="138" y="252" width="24" height="7" rx="3" fill="#492F1F"/>
        <rect x="142" y="244" width="16" height="4" rx="2" fill="#6C3925"/>
      ` : ''}
      ${hasStrings ? `
        <line x1="146" y1="86" x2="146" y2="252" stroke="#E9D5B4" stroke-width="1.8"/>
        <line x1="154" y1="86" x2="154" y2="252" stroke="#E9D5B4" stroke-width="1.8"/>
      ` : ''}
      ${hasBow ? `
        <path d="M60 200 Q150 178 250 205" fill="none" stroke="#B4946B" stroke-width="4" stroke-linecap="round"/>
        <line x1="62" y1="204" x2="248" y2="209" stroke="#F2E3C8" stroke-width="1.6"/>
      ` : ''}
    </svg>
  `;
}

function renderCraftGame(){
  const tabsEl = document.getElementById('cgTabs');
  const titleEl = document.getElementById('cgStepTitle');
  const optsEl = document.getElementById('cgOptions');
  const actionEl = document.getElementById('cgActionBtn');
  const hintEl = document.getElementById('cgHint');
  const nextEl = document.getElementById('cgNext');
  const progEl = document.getElementById('cgProg');
  if(!tabsEl) return;

  const step = CRAFT_GAME.steps[CRAFT_GAME.currentStep];
  if(!step) return;

  // Tabs
  tabsEl.innerHTML = '';
  CRAFT_GAME.steps.forEach((s, i)=>{
    const b = document.createElement('button');
    b.className = 'cg-tab';
    if(i === CRAFT_GAME.currentStep) b.classList.add('active');
    if(CRAFT_GAME.doneSteps.has(s.id)) b.classList.add('done');
    b.textContent = `${i+1}. ${t(s.i18nTitle).split(':')[1]?.trim() || t(s.i18nTitle)}`;
    b.addEventListener('click', ()=>{
      if(CRAFT_GAME.doneSteps.has(s.id) || i === CRAFT_GAME.currentStep) return;
      CRAFT_GAME.currentStep = i;
      CRAFT_GAME.selected = CRAFT_GAME.selected || {};
      CRAFT_GAME.progress = 0;
      renderCraftGame();
      renderNhiSvg();
    });
    tabsEl.appendChild(b);
  });

  // Step title
  titleEl.textContent = t(step.i18nTitle);

  // Options
  optsEl.innerHTML = '';
  if(step.options.length > 0){
    step.options.forEach((optKey, idx)=>{
      const opt = document.createElement('button');
      opt.className = 'cg-opt';
      opt.textContent = t(optKey);
      const selName = 'step' + step.id;
      if(CRAFT_GAME.selected && CRAFT_GAME.selected[selName] === optKey){
        opt.classList.add('selected');
      }
      opt.addEventListener('click', ()=>{
        CRAFT_GAME.selected = CRAFT_GAME.selected || {};
        CRAFT_GAME.selected[selName] = optKey;
        renderCraftGame();
        renderNhiSvg();
      });
      optsEl.appendChild(opt);
    });
  }

  // Action button
  actionEl.textContent = t(step.action);
  actionEl.disabled = CRAFT_GAME.doneSteps.has(step.id);

  // Hint
  hintEl.textContent = CRAFT_GAME.doneSteps.has(step.id)
    ? '✅ ' + t(step.done)
    : t(step.i18nHint);

  // Next
  nextEl.disabled = !CRAFT_GAME.doneSteps.has(step.id);
  if(CRAFT_GAME.currentStep === CRAFT_GAME.steps.length - 1){
    nextEl.textContent = '🎉 Hoàn thành!';
  } else {
    nextEl.textContent = t('cg_next');
  }

  // Progress bar
  progEl.style.width = (CRAFT_GAME.doneSteps.size / CRAFT_GAME.steps.length * 100) + '%';
}

function craftAction(){
  const step = CRAFT_GAME.steps[CRAFT_GAME.currentStep];
  if(!step || CRAFT_GAME.doneSteps.has(step.id)) return;
  // Kiểm tra điều kiện
  const selName = 'step' + step.id;
  if(step.requireSelect && (!CRAFT_GAME.selected || !CRAFT_GAME.selected[selName])){
    return;
  }
  CRAFT_GAME.doneSteps.add(step.id);
  // Nếu còn bước sau → tự chuyển
  if(CRAFT_GAME.currentStep < CRAFT_GAME.steps.length - 1){
    setTimeout(()=>{
      CRAFT_GAME.currentStep++;
      renderCraftGame();
      renderNhiSvg();
    }, 600);
  } else {
    renderCraftGame();
    renderNhiSvg();
  }
}

function initCraftGame(){
  const actionEl = document.getElementById('cgActionBtn');
  const nextEl = document.getElementById('cgNext');
  const svgWrap = document.getElementById('cgSvgWrap');
  if(!actionEl) return;

  actionEl.addEventListener('click', craftAction);
  nextEl.addEventListener('click', ()=>{
    if(CRAFT_GAME.currentStep < CRAFT_GAME.steps.length - 1){
      CRAFT_GAME.currentStep++;
      renderCraftGame();
      renderNhiSvg();
    }
  });

  // Drag để gọt ở bước 1
  let rubStart = false;
  svgWrap.addEventListener('mousedown', ()=>{ rubStart = true; });
  svgWrap.addEventListener('mouseup', ()=>{ rubStart = false; });
  svgWrap.addEventListener('mousemove', ()=>{
    if(rubStart && CRAFT_GAME.currentStep === 0 && !CRAFT_GAME.doneSteps.has(1)){
      CRAFT_GAME.progress = Math.min(100, CRAFT_GAME.progress + 6);
      const progEl = document.getElementById('cgProg');
      if(progEl) progEl.style.width = (CRAFT_GAME.progress/100 * 25) + '%';
      if(CRAFT_GAME.progress >= 60){
        rubStart = false;
        if(CRAFT_GAME.selected && CRAFT_GAME.selected.step1){
          craftAction();
        }
      }
    }
  });

  renderCraftGame();
  renderNhiSvg();
}

/* ============ 7. GAME 2: GIẢ LẬP CHƠI ĐÀN NHỊ ============ */
function playNhiString(idx){
  const freq = idx === 0 ? 392.00 : 659.25;
  playNhiNote(freq, 1.1);
  const sim = document.getElementById('simNhi');
  if(sim){
    sim.classList.remove('bowing');
    void sim.offsetWidth;
    sim.classList.add('bowing');
  }
  document.querySelectorAll('.str-btn').forEach((b,i)=>b.classList.toggle('hit', i===idx));
  setTimeout(()=>document.querySelectorAll('.str-btn').forEach(b=>b.classList.remove('hit')), 250);
  buildWave('wave');
}

let waveTimer = null;
function buildWave(waveId){
  const waveEl = document.getElementById(waveId);
  if(!waveEl) return;
  if(!waveEl.children.length){
    for(let i=0;i<36;i++) waveEl.appendChild(document.createElement('span'));
  }
  const bars = [...waveEl.children];
  bars.forEach(b=>b.style.height = (8+Math.random()*20) + 'px');
  clearTimeout(waveTimer);
  let t = 0;
  const animate = ()=>{
    t += 0.06;
    bars.forEach((b,i)=>{ b.style.height = (Math.abs(Math.sin(t+i*0.4))*30+6) + 'px'; });
    waveTimer = setTimeout(animate, 90);
  };
  animate();
  setTimeout(()=>{
    clearTimeout(waveTimer);
    bars.forEach(b=>b.style.height = '8px');
  }, 1200);
}

function initNhiSim(){
  if(!document.getElementById('simNhi')) return;
  document.querySelectorAll('.str-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>playNhiString(parseInt(btn.dataset.string)));
  });
  let toggleStr = 0;
  document.getElementById('simNhi').addEventListener('click', ()=>{
    playNhiString(toggleStr);
    toggleStr = 1 - toggleStr;
  });
  document.addEventListener('keydown', e=>{
    if(e.target.matches('input,textarea')) return;
    const k = e.key.toLowerCase();
    if(k === 'a') playNhiString(0);
    if(k === 'd') playNhiString(1);
    if(k === ' '){ e.preventDefault(); playNhiString(Math.floor(Math.random()*2)); }
  });
}

/* ============ 8. GAME 3: GIẢ LẬP CHƠI ĐÀN TRANH ============ */
const TRANH_STRINGS = [
  // 17 dây từ trầm đến cao — ngũ cung (do re fa sol la) lặp lại
  { note:'C3',  freq:130.81 },
  { note:'D3',  freq:146.83 },
  { note:'F3',  freq:174.61 },
  { note:'G3',  freq:196.00 },
  { note:'A3',  freq:220.00 },
  { note:'C4',  freq:261.63 },
  { note:'D4',  freq:293.66 },
  { note:'F4',  freq:349.23 },
  { note:'G4',  freq:392.00 },
  { note:'A4',  freq:440.00 },
  { note:'C5',  freq:523.25 },
  { note:'D5',  freq:587.33 },
  { note:'F5',  freq:698.46 },
  { note:'G5',  freq:783.99 },
  { note:'A5',  freq:880.00 },
  { note:'C6',  freq:1046.50 },
  { note:'D6',  freq:1174.66 }
];

function playTranhString(idx){
  const s = TRANH_STRINGS[idx];
  if(!s) return;
  playTranhNote(s.freq, 1.6);
  const el = document.querySelectorAll('.tranh-string')[idx];
  if(el){
    el.classList.remove('vibrate');
    void el.offsetWidth;
    el.classList.add('vibrate');
  }
  buildWave('wave3');
}

function initTranhSim(){
  const board = document.getElementById('tranhBoard');
  if(!board) return;
  board.innerHTML = '';
  TRANH_STRINGS.forEach((s, i)=>{
    const div = document.createElement('div');
    div.className = 'tranh-string';
    div.innerHTML = `<span class="note-name">${s.note}</span><span class="finger-hint">${i+1}</span>`;
    div.addEventListener('click', ()=>playTranhString(i));
    board.appendChild(div);
  });
  // Phím tắt
  document.addEventListener('keydown', e=>{
    if(e.target.matches('input,textarea')) return;
    const key = e.key.toLowerCase();
    const num = parseInt(key);
    if(num >= 1 && num <= 9){ playTranhString(num - 1); }
    else if(key === 'q') playTranhString(9);
    else if(key === 'w') playTranhString(10);
    else if(key === 'e') playTranhString(11);
    else if(key === 'r') playTranhString(12);
    else if(key === 't') playTranhString(13);
    else if(key === 'y') playTranhString(14);
    else if(key === 'u') playTranhString(15);
    else if(key === 'i') playTranhString(16);
  });
}

/* ============ 9. STEP GALLERY (ảnh các bước làm đàn) ============ */
const STEP_IMAGES = [
  // Bước 1: 4 ảnh
  { step:1, images:['images/buoc1-1.jpg','images/buoc1-2.jpg','images/buoc1-3.jpg','images/buoc1-4.jpg'] },
  // Bước 2: 3 ảnh
  { step:2, images:['images/buoc2-1.jpg','images/buoc2-2.jpg','images/buoc2-3.jpg'] },
  // Bước 3: 2 ảnh
  { step:3, images:['images/buoc3-1.jpg','images/buoc3-2.jpg'] },
  // Bước 4: 2 ảnh
  { step:4, images:['images/buoc4-1.jpg','images/buoc4-2.jpg'] },
  // Bước 5: 2 ảnh
  { step:5, images:['images/buoc5-1.jpg','images/buoc5-2.jpg'] },
  // Bước 6: không có ảnh
  { step:6, images:['images/buoc5-1.png'] },
];

let sgCurrentStep = 0;
let sgCurrentImg = 0;

function renderStepGallery(){
  const stepsEl = document.getElementById('sgSteps');
  const imgsEl = document.getElementById('sgImages');
  const counterEl = document.getElementById('sgCounter');
  if(!stepsEl) return;

  // Tabs bước
  stepsEl.innerHTML = '';
  STEP_IMAGES.forEach((s, i)=>{
    const b = document.createElement('button');
    b.className = 'sg-step' + (i === sgCurrentStep ? ' active' : '');
    b.textContent = t('sg_step' + s.step);
    b.addEventListener('click', ()=>{
      sgCurrentStep = i;
      sgCurrentImg = 0;
      renderStepGallery();
    });
    stepsEl.appendChild(b);
  });

  // Ảnh
  const cur = STEP_IMAGES[sgCurrentStep];
  imgsEl.innerHTML = '';
  if(cur.images.length === 0){
    imgsEl.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#5A3D27;font-style:italic;font-size:.86rem;padding:20px">📷 Bước này không có ảnh minh họa — bạn có thể chèn sau nếu muốn.</p>';
    counterEl.textContent = '';
    return;
  }
  cur.images.forEach((src, i)=>{
    const fig = document.createElement('figure');
    fig.className = 'photo';
    fig.innerHTML = `
      <img src="${src}" alt="" loading="lazy">
      <figcaption>[TIÊU ĐỀ]</figcaption>
    `;
    imgsEl.appendChild(fig);
  });
  counterEl.textContent = t('sg_counter')
    .replace('{a}', sgCurrentImg + 1)
    .replace('{b}', cur.images.length)
    .replace('{step}', t('sg_step' + cur.step));
}

function initStepGallery(){
  const prev = document.getElementById('sgPrev');
  const next = document.getElementById('sgNext');
  if(!prev || !next) return;
  prev.addEventListener('click', ()=>{
    if(sgCurrentStep > 0){ sgCurrentStep--; sgCurrentImg = 0; renderStepGallery(); }
  });
  next.addEventListener('click', ()=>{
    if(sgCurrentStep < STEP_IMAGES.length - 1){ sgCurrentStep++; sgCurrentImg = 0; renderStepGallery(); }
  });
  renderStepGallery();
}

/* ============ 10. POLL ============ */
const POLL = {
  optionKeys:['poll_o1','poll_o2','poll_o3','poll_o4','poll_o5'],
  votes:[128, 164, 143, 97, 88]
};
let pollPicked = null, pollVoted = false;

function renderPoll(){
  const pollListEl = document.getElementById('pollList');
  const pollBtn = document.getElementById('pollBtn');
  const pollTotalEl = document.getElementById('pollTotal');
  if(!pollListEl) return;

  pollListEl.innerHTML = '';
  POLL.optionKeys.forEach((key, i)=>{
    const div = document.createElement('div');
    div.className = 'poll-option' + (pollPicked === i && !pollVoted ? ' picked' : '');
    div.innerHTML = `
      <div class="poll-fill"></div>
      <div class="poll-radio"></div>
      <div class="poll-label">${t(key)}</div>
      <div class="poll-pct">0%</div>
    `;
    div.addEventListener('click', ()=>{
      if(pollVoted) return;
      pollPicked = i;
      document.querySelectorAll('.poll-option').forEach(el=>el.classList.remove('picked'));
      div.classList.add('picked');
      pollBtn.disabled = false;
    });
    pollListEl.appendChild(div);
  });

  if(pollVoted){
    pollBtn.disabled = true;
    pollBtn.textContent = t('poll_btn_done');
    revealPoll();
  } else {
    pollBtn.disabled = (pollPicked === null);
    pollBtn.textContent = t('poll_btn');
  }
  const total = POLL.votes.reduce((a,b)=>a+b, 0);
  pollTotalEl.textContent = t('poll_total').replace('{n}', total.toLocaleString());
}
function revealPoll(){
  const total = POLL.votes.reduce((a,b)=>a+b, 0);
  document.querySelectorAll('.poll-option').forEach((el, i)=>{
    const pct = Math.round(POLL.votes[i]/total*100);
    el.classList.add('revealed');
    el.querySelector('.poll-pct').textContent = pct + '%';
    el.querySelector('.poll-fill').style.width = pct + '%';
  });
}
function initPoll(){
  const pollBtn = document.getElementById('pollBtn');
  if(!pollBtn) return;
  pollBtn.addEventListener('click', ()=>{
    if(pollVoted || pollPicked === null) return;
    POLL.votes[pollPicked]++;
    pollVoted = true;
    pollBtn.disabled = true;
    pollBtn.textContent = t('poll_btn_done');
    const total = POLL.votes.reduce((a,b)=>a+b, 0);
    document.getElementById('pollTotal').textContent = t('poll_total').replace('{n}', total.toLocaleString());
    revealPoll();
  });
  renderPoll();
}

/* ============ 11. COMMENT ============ */
let comments = [];
function seedComments(){
  comments = [
    { name:t('cmt_seed1_name'), text:t('cmt_seed1_text'), time:t('cmt_2h') },
    { name:t('cmt_seed2_name'), text:t('cmt_seed2_text'), time:t('cmt_5h') },
    { name:t('cmt_seed3_name'), text:t('cmt_seed3_text'), time:t('cmt_1d') }
  ];
}
function escapeHTML(s){
  return s.replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}
function renderComments(){
  const commentListEl = document.getElementById('commentList');
  const cCountEl = document.getElementById('cCount');
  if(!commentListEl) return;
  commentListEl.innerHTML = '';
  cCountEl.textContent = t('cmt_count').replace('{n}', comments.length);
  if(comments.length === 0){
    commentListEl.innerHTML = `<p class="empty-comment">${t('cmt_empty')}</p>`;
    return;
  }
  comments.forEach(c=>{
    const div = document.createElement('div');
    div.className = 'comment-item';
    div.innerHTML = `<div class="who">${escapeHTML(c.name)} <span>${escapeHTML(c.time)}</span></div>
      <p>${escapeHTML(c.text)}</p>`;
    commentListEl.appendChild(div);
  });
}
function initComment(){
  const cSend = document.getElementById('cSend');
  if(!cSend) return;
  cSend.addEventListener('click', ()=>{
    const nameEl = document.getElementById('cName');
    const textEl = document.getElementById('cText');
    const name = nameEl.value.trim() || t('cmt_anon');
    const text = textEl.value.trim();
    if(!text){ textEl.focus(); textEl.style.borderColor = '#AA613C'; return; }
    comments.unshift({ name, text, time:t('cmt_just_now') });
    textEl.value = '';
    textEl.style.borderColor = '';
    renderComments();
  });
  renderComments();
}

/* ============ 12. SMOOTH SCROLL ============ */
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', e=>{
    const id = a.getAttribute('href');
    if(id === '#') return;
    const el = document.querySelector(id);
    if(el){
      e.preventDefault();
      const top = el.getBoundingClientRect().top + window.pageYOffset - 84;
      window.scrollTo({ top, behavior:'smooth' });
    }
  });
});

/* ============ 13. CALLBACK KHI ĐỔI NGÔN NGỮ ============ */
window._onLangChange = function(){
  renderCraftGame();
  renderNhiSvg();
  renderStepGallery();
  renderPoll();
  renderComments();
  if(comments.length === 0) seedComments();
  updateMusicUI();
};

/* ============ 14. KHỞI TẠO ============ */
function init(){
  applyI18N();
  seedComments();
  initCraftGame();
  initNhiSim();
  initTranhSim();
  initStepGallery();
  initPoll();
  initComment();
  updateMusicUI();
  console.log('🎭 Bức tranh chuyển động đã sẵn sàng!');
}
init();
/* ============================================================
   VẬT LIỆU CHÍNH (matx) — Bấm vào hiện thẻ chi tiết
   Tự chứa hoàn toàn — không phụ thuộc i18n.js hay Sound
   ============================================================ */
(function(){
  const DATA = {
    1: {
      vi: { name:'Bầu đàn', title:'Bầu đàn (bát nhị)',
            desc:'Ống gỗ lớn — anh thường dùng gỗ trắc, gỗ mun, gỗ cẩm lai… Bát nhị có 2 đầu, ngựa đàn nằm khoảng giữa mặt da.' },
      en: { name:'Resonator', title:'Resonator (bát nhị)',
            desc:'A large wooden tube — typically made from trắc, mun or cẩm lai wood. The bát nhị has two ends; the bridge sits roughly midway on the skin face.' },
      img:'images/mat-bau.jpg', emoji:'🪵'
    },
    2: {
      vi: { name:'Mặt bịt da', title:'Mặt bịt da',
            desc:'Da trăn hoặc da kỳ đà đảm bảo cả chất lượng và thẩm mỹ. Một đầu bịt da, đầu kia xòe ra để không hoặc gắn màn gỗ điêu khắc riêng.' },
      en: { name:'Skin cover', title:'Skin cover',
            desc:'Python or monitor-lizard skin — ensuring both quality and aesthetics. One end is covered with skin; the other flares out, plain or fitted with a carved wooden panel.' },
      img:'images/mat-da.jpg', emoji:'🐍'
    },
    3: {
      vi: { name:'Dọc nhị', title:'Dọc nhị (cần nhị, cán nhị)',
            desc:'Thanh gỗ cứng thẳng, chịu lực tốt; phần đầu nghiêng về phía sau, phần gốc được cắm xuyên qua bát nhị.' },
      en: { name:'Neck', title:'Neck (cần nhị, cán nhị)',
            desc:'A straight, strong hardwood bar. The top tilts backwards; the base passes right through the resonator.' },
      img:'images/mat-cannhi.jpg', emoji:'🪵'
    },
    4: {
      vi: { name:'Phụ kiện', title:'Phụ kiện',
            desc:'2 trục vặn bằng gỗ, ngựa đàn, chốt/khuyết nhị, 2 dây đàn (sợi tơ hay nilon vẫn được tận dụng nhiều nhất vì âm sắc chuẩn).' },
      en: { name:'Accessories', title:'Accessories',
            desc:'Two wooden tuning pegs, bridge, string notch, and two strings (silk or nylon are most commonly used for the truest tone).' },
      img:'images/mat-phukien.jpg', emoji:'⚙️'
    },
    5: {
      vi: { name:'Cung vĩ', title:'Cung vĩ',
            desc:'Làm bằng cành tre hoặc gỗ có mắc lông đuôi ngựa. Lông nằm giữa hai dây đàn để kéo đẩy, cọ xát tạo âm thanh — do lông kẹt hai dây nên không thể tách rời cung vĩ khỏi thân đàn.' },
      en: { name:'Bow', title:'Bow',
            desc:'Made from bamboo or wood with horsehair. The hair sits between the two strings to bow back and forth, creating sound — because the hair is trapped between the strings, the bow cannot be detached from the instrument.' },
      img:'images/mat-cungvi.jpg', emoji:'🏹'
    },
    6: {
      vi: { name:'Nhựa thông', title:'Dây vĩ & bột nhựa thông',
            desc:'Dây vĩ xưa làm bằng lông đuôi ngựa, ngày nay cước sợi nhỏ phổ biến và tiện lợi hơn. Bột nhựa thông rắc lên dây tạo ma sát và giữ dây bền hơn.' },
      en: { name:'Rosin', title:'Bow hair & rosin',
            desc:'Bow hair was traditionally horsehair; today fine fishing line is more common and convenient. Rosin powder is dusted onto the hair to create friction and prolong its life.' },
      img:'images/mat-nhuathong.jpg', emoji:'🟡'
    }
  };

  const HEAD = {
    vi: {
      kicker:'Vật liệu chính',
      title:'🧰 Sáu nhóm vật liệu làm nên cây đàn nhị',
      intro:'Rê chuột để xem tên — bấm vào để đọc mô tả chi tiết.',
      center:'ĐÀN NHỊ HOÀN CHỈNH'
    },
    en: {
      kicker:'Main Materials',
      title:'🧰 Six groups of materials for a đàn nhị',
      intro:'Hover to see the name — click to read the full description.',
      center:'COMPLETE ĐÀN NHỊ'
    }
  };

  const detail  = document.getElementById('matxDetail');
  const dThumb  = document.getElementById('matxDetailThumb');
  const dTitle  = document.getElementById('matxDetailTitle');
  const dDesc   = document.getElementById('matxDetailDesc');
  const dClose  = document.getElementById('matxClose');
  if(!detail) return;

  let currentId = null;

  function lang(){
    // Ưu tiên biến LANG toàn cục, sau đó localStorage, cuối cùng 'vi'
    if(typeof LANG !== 'undefined' && (LANG === 'vi' || LANG === 'en')) return LANG;
    const l = localStorage.getItem('lang');
    return (l === 'en') ? 'en' : 'vi';
  }

  function show(id){
    const item = DATA[id];
    if(!item) return;
    currentId = id;
    const L = lang();
    const txt = item[L] || item.vi;

    dThumb.innerHTML = '';
    const img = document.createElement('img');
    img.src = item.img;
    img.alt = txt.title;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    img.onerror = () => { dThumb.textContent = item.emoji; };
    dThumb.appendChild(img);

    dTitle.textContent = txt.title;
    dDesc.textContent  = txt.desc;
    detail.classList.add('show');
  }

  function hide(){
    detail.classList.remove('show');
    currentId = null;
  }

  function translate(){
    const L = lang();
    // Tiêu đề
    document.querySelectorAll('#matx [data-matx]').forEach(el => {
      const k = el.getAttribute('data-matx');
      if(k === 'kicker') el.textContent = HEAD[L].kicker;
      else if(k === 'title') el.textContent = HEAD[L].title;
      else if(k === 'intro') el.textContent = HEAD[L].intro;
      else if(k === 'center_label') el.textContent = HEAD[L].center;
      else if(DATA[k]) el.textContent = DATA[k][L].name;
    });
    // Nếu thẻ chi tiết đang mở → dịch lại
    if(currentId && detail.classList.contains('show')){
      const txt = DATA[currentId][L] || DATA[currentId].vi;
      dTitle.textContent = txt.title;
      dDesc.textContent  = txt.desc;
    }
  }

  // Gắn sự kiện cho 6 vật liệu + 6 chip
  document.querySelectorAll('.matx-item, .matx-chip').forEach(el => {
    el.addEventListener('click', e => {
      e.stopPropagation();
      show(el.dataset.id);
    });
  });

  if(dClose){
    dClose.addEventListener('click', e => {
      e.stopPropagation();
      hide();
    });
  }

  document.addEventListener('click', e => {
    if(!e.target.closest('.matx-item, .matx-chip, .matx-detail')){
      hide();
    }
  });

  // Theo dõi đổi ngôn ngữ — khi bấm VI/EN ở header
  // Cách 1: quan sát class 'active' của 2 nút
  const btnVI = document.getElementById('btnVI');
  const btnEN = document.getElementById('btnEN');
  if(btnVI) btnVI.addEventListener('click', () => setTimeout(translate, 50));
  if(btnEN) btnEN.addEventListener('click', () => setTimeout(translate, 50));

  // Cách 2: MutationObserver trên localStorage (dự phòng)
  // Gọi dịch lần đầu
  translate();
})();