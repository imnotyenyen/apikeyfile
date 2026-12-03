/* YOUNJKey · giao diện Giáng sinh + trình phát nhạc. Gắn vào index.html bằng: <script src="/js/xmas.js" defer></script> */
(function () {
  'use strict';
  var IMG = '/img/', root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TRACKS = [
    { t: 'Holly Jolly Christmas', u: 'https://github.com/imnotyenyen/ArchiveData/raw/refs/heads/main/Music/Holly-Jolly-Christmas.mp3' },
    { t: 'Jingle Bells',          u: 'https://github.com/imnotyenyen/ArchiveData/raw/refs/heads/main/Music/jingle-bells.mp3' }
  ];

  /* ---------- CSS ---------- */
  var css = [
  '.xm-garland{position:absolute;z-index:1;top:env(safe-area-inset-top);left:50%;transform:translateX(-50%);width:min(100vw,640px);aspect-ratio:4.4/1;object-fit:cover;object-position:50% 47%;pointer-events:none}',
  'body[data-view="key"] .xm-garland{display:none}',
  '.xm-cn{position:fixed;bottom:-6px;width:clamp(96px,30vw,150px);z-index:1;pointer-events:none;opacity:.95}',
  '.xm-cn.l{left:-8px;transform:scaleY(-1)}.xm-cn.r{right:-8px;transform:rotate(180deg)}',
  '#xmSnow{position:fixed;inset:0;width:100%;height:100%;z-index:7;pointer-events:none}',
  '.xm-fly{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:6}',
  '.xm-fly>div{position:absolute;left:0;opacity:0;will-change:transform}',
  '.xm-fly img{display:block;width:100%;height:auto;animation:xmBob 2.4s ease-in-out infinite}',
  '#xmS1{top:7vh;width:min(46vw,200px);animation:xmF1 34s linear 2s infinite}',
  '#xmS2{top:22vh;width:min(24vw,96px);animation:xmF2 27s linear 12s infinite}',
  '#xmS2 img{scale:-1 1}',
  '#xmCar{bottom:0;width:min(70vw,280px);animation:xmC 50s linear 5s infinite}',
  '@keyframes xmF1{0%{transform:translateX(105vw);opacity:1}56%{transform:translateX(-110%);opacity:1}56.1%,100%{transform:translateX(-110%);opacity:0}}',
  '@keyframes xmF2{0%{transform:translateX(105vw);opacity:1}62%{transform:translateX(-120%);opacity:1}62.1%,100%{transform:translateX(-120%);opacity:0}}',
  '@keyframes xmC{0%{transform:translateX(105vw);opacity:1}36%{transform:translateX(-110%);opacity:1}36.1%,100%{transform:translateX(-110%);opacity:0}}',
  '@keyframes xmBob{50%{transform:translateY(-6px)}}',
  /* màu Giáng sinh */
  '#night{background:radial-gradient(130% 90% at 50% 115%,#0f3558 0%,#08203a 40%,#040d1b 74%,#02060e 100%)}',
  '.au.a1{background:linear-gradient(90deg,transparent,#14a86b 24%,#22d3a0 50%,#2f7cf6 76%,transparent)}',
  '.au.a2{background:linear-gradient(90deg,transparent,#f0475c 22%,#f7c85a 56%,#22b36a 82%,transparent)}',
  '.btn{--gradient:linear-gradient(135deg,#f0475c,#b3122b);box-shadow:0 14px 30px -14px rgba(224,40,70,.8),inset 0 1px 0 rgba(255,255,255,.4)}',
  '.btn.ready{animation:xmReady 2s ease-out infinite}',
  '@keyframes xmReady{0%{box-shadow:0 14px 30px -14px rgba(224,40,70,.8),0 0 0 0 rgba(247,200,90,.6)}70%,100%{box-shadow:0 14px 30px -14px rgba(224,40,70,.8),0 0 0 14px rgba(247,200,90,0)}}',
  '.task-go,.num{--gradient:linear-gradient(135deg,#22b36a,#13794a)}',
  '.home-card::after{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:repeating-linear-gradient(135deg,#e63946 0 12px,#fff 12px 24px);opacity:.92;pointer-events:none}',
  '.avatar{position:relative}',
  '.xm-hat{position:absolute;left:-12px;top:-20px;width:46px;transform:rotate(-16deg);z-index:2;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.3))}',
  '.home-card .xm-santa{position:absolute;right:12px;top:10px;width:58px;height:58px;pointer-events:none;z-index:2}',
  '.hero{position:relative}',
  '.hero .xm-santa2{position:absolute;right:8%;top:6px;width:72px;pointer-events:none}',
  /* trình phát nhạc */
  '.xm-pl{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));z-index:70;font-family:var(--font);color:var(--text)}',
  '.xm-pl button{font-family:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
  '.xm-disc{position:relative;width:54px;height:54px;padding:0;border-radius:50%;border:1px solid var(--glass-line);display:grid;place-items:center;background:var(--glass-b);-webkit-backdrop-filter:blur(16px) saturate(170%);backdrop-filter:blur(16px) saturate(170%);box-shadow:inset 0 1px 0 var(--hl),0 10px 24px -10px var(--glass-shadow);transition:transform .2s}',
  '.xm-disc:active{transform:scale(.92)}',
  '.xm-vinyl{position:relative;flex:none;width:38px;height:38px;border-radius:50%;background:repeating-radial-gradient(circle,#15151f 0 2px,#27273a 2px 4px);box-shadow:0 2px 6px rgba(0,0,0,.4)}',
  '.xm-vinyl::before{content:"";position:absolute;inset:13px;border-radius:50%;background:linear-gradient(135deg,#f0475c,#f7c85a)}',
  '.xm-vinyl::after{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg,transparent 0 20%,rgba(255,255,255,.24) 25%,transparent 32% 70%,rgba(255,255,255,.18) 76%,transparent 82%)}',
  '.xm-pl[data-play="1"] .xm-vinyl{animation:xmSpin 3.2s linear infinite}',
  '@keyframes xmSpin{to{transform:rotate(360deg)}}',
  '.xm-eq{position:absolute;right:-3px;top:-3px;display:none;gap:2px;align-items:flex-end;height:16px;padding:4px 5px;border-radius:99px;background:#e63946;box-shadow:0 4px 10px -3px rgba(230,57,70,.8)}',
  '.xm-pl[data-play="1"] .xm-eq{display:flex}',
  '.xm-eq i{width:2.5px;height:100%;border-radius:2px;background:#fff;transform-origin:bottom;animation:xmEq .9s ease-in-out infinite}',
  '.xm-eq i:nth-child(2){animation-delay:.2s}.xm-eq i:nth-child(3){animation-delay:.4s}',
  '@keyframes xmEq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}',
  '.xm-pl .xm-panel{position:absolute;left:0;bottom:66px;width:min(310px,calc(100vw - 28px));padding:16px;border-radius:26px;opacity:0;visibility:hidden;transform:translateY(14px) scale(.96);transform-origin:bottom left;transition:opacity .3s,transform .4s cubic-bezier(.22,1,.36,1),visibility 0s .4s}',
  '.xm-pl[data-open="1"] .xm-panel{opacity:1;visibility:visible;transform:none;transition:opacity .3s,transform .4s cubic-bezier(.22,1,.36,1)}',
  '.xm-pl .xm-panel{background:linear-gradient(160deg,rgba(18,34,64,.96),rgba(8,18,38,.97))}[data-theme="light"] .xm-pl .xm-panel{background:linear-gradient(160deg,rgba(255,255,255,.97),rgba(238,246,255,.97))}',
  '.xm-top{display:flex;align-items:center;gap:12px;margin-bottom:14px}',
  '.xm-top .xm-vinyl{width:46px;height:46px}.xm-top .xm-vinyl::before{inset:16px}',
  '.xm-meta{flex:1;min-width:0}',
  '.xm-tt{font-size:16px;font-weight:800;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.xm-st{font-size:12.5px;font-weight:700;color:var(--muted)}',
  '.xm-x{width:32px;height:32px;border-radius:50%;border:1px solid var(--box-border);background:var(--box-bg);font-size:18px;line-height:1}',
  '.xm-seek{-webkit-appearance:none;appearance:none;display:block;width:100%;height:6px;margin:0;border-radius:99px;outline:none;background:linear-gradient(90deg,#f0475c var(--p,0%),var(--box-border) var(--p,0%))}',
  '.xm-seek::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;border:3px solid #f0475c;box-shadow:0 2px 6px rgba(0,0,0,.3)}',
  '.xm-seek::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:#fff;border:3px solid #f0475c}',
  '.xm-time{display:flex;justify-content:space-between;margin:6px 0 10px;font-size:12px;font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums}',
  '.xm-ctl{display:flex;align-items:center;justify-content:center;gap:12px}',
  '.xm-b{width:42px;height:42px;border-radius:50%;border:1px solid var(--box-border);background:var(--box-bg);display:grid;place-items:center;transition:transform .2s}',
  '.xm-b:active,.xm-play:active{transform:scale(.9)}',
  '.xm-b svg,.xm-play svg{width:20px;height:20px;fill:currentColor}',
  '.xm-play{width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.35)!important;color:#fff!important;display:grid;place-items:center;background:linear-gradient(135deg,#f0475c,#b3122b);box-shadow:0 10px 22px -10px rgba(224,40,70,.9),inset 0 1px 0 rgba(255,255,255,.4);transition:transform .2s}',
  '.xm-play svg{width:24px;height:24px}',
  '.xm-play .ps{display:none}.xm-pl[data-play="1"] .xm-play .pp{display:none}.xm-pl[data-play="1"] .xm-play .ps{display:block}',
  '.xm-b .vm{display:none}.xm-pl[data-mute="1"] .xm-b .vm{display:block}.xm-pl[data-mute="1"] .xm-b .vo{display:none}',
  '.xm-list{display:flex;flex-direction:column;gap:6px;margin-top:14px}',
  '.xm-li{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:14px;border:1px solid var(--box-border);background:var(--box-bg);font-size:14px;font-weight:700;text-align:left}',
  '.xm-li i{width:18px;text-align:center;font-style:normal;font-size:12px;color:var(--muted)}',
  '.xm-li.on{border-color:#f0475c;background:rgba(240,71,92,.12)}.xm-li.on i{color:#f0475c}',
  '.xm-tip{display:none;position:absolute;left:64px;bottom:11px;white-space:nowrap;padding:9px 14px;border-radius:99px;font-size:13px;font-weight:800;background:linear-gradient(135deg,#f0475c,#b3122b);color:#fff;box-shadow:0 10px 22px -10px rgba(224,40,70,.9);animation:xmTip 1.8s ease-in-out infinite;pointer-events:none}',
  '.xm-pl[data-tip="1"] .xm-tip{display:block}',
  '@keyframes xmTip{50%{transform:translateX(4px)}}',
  '@media (prefers-reduced-motion:reduce){.xm-fly{display:none}.xm-pl[data-play="1"] .xm-vinyl,.xm-eq i,.xm-tip{animation:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- trang trí ---------- */
  function el(tag, cls, html, id) { var n = document.createElement(tag); if (cls) n.className = cls; if (id) n.id = id; if (html != null) n.innerHTML = html; return n; }
  function img(src, cls) { var i = new Image(); i.src = IMG + src; i.alt = ''; i.setAttribute('aria-hidden', 'true'); i.draggable = false; if (cls) i.className = cls; return i; }
  var first = document.body.firstChild;
  function put(n) { document.body.insertBefore(n, first); }
  put(img('Merry_Christmas_Sticker.gif', 'xm-garland'));
  put(img('xmas-frame.png', 'xm-cn l'));
  put(img('xmas-frame.png', 'xm-cn r'));

  var fly = el('div', 'xm-fly');
  fly.setAttribute('aria-hidden', 'true');
  [['xmS1', 'santa-sleigh-1.gif'], ['xmS2', 'santa-sleigh-2.gif'], ['xmCar', 'index.gif']].forEach(function (a) {
    var d = el('div', '', null, a[0]); d.appendChild(img(a[1])); fly.appendChild(d);
  });
  document.body.appendChild(fly);

  var card = document.querySelector('.home-card'); if (card) card.appendChild(img('santa-dancing-1.gif', 'xm-santa'));
  var hero = document.querySelector('.hero'); if (hero) hero.appendChild(img('santa-dancing-1.gif', 'xm-santa2'));
  var av = document.querySelector('.avatar');
  if (av) av.insertAdjacentHTML('beforeend', '<svg class="xm-hat" viewBox="0 0 60 56" aria-hidden="true"><path d="M8 40C8 18 26 6 46 12C38 14 36 26 46 40Z" fill="#e63946"/><rect x="2" y="36" width="50" height="14" rx="7" fill="#fff"/><circle cx="48" cy="12" r="7" fill="#fff"/></svg>');

  /* ---------- tuyết rơi ---------- */
  (function () {
    var cv = el('canvas', '', null, 'xmSnow'); cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    var c = cv.getContext('2d'), W, H, F = [];
    function mk(f) { var r = .8 + Math.pow(Math.random(), 2) * 3; return { x: Math.random() * W, y: f ? Math.random() * H : -10, r: r, v: .35 + r * .32, a: .5 + Math.random() * .45, p: Math.random() * 6.3, w: .4 + Math.random() * 1.1, k: Math.random() * 6.3 }; }
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      F = []; for (var i = 0, n = Math.max(60, Math.min(140, W * H / 6000 | 0)); i < n; i++) F.push(mk(true));
    }
    function draw(t) {
      c.clearRect(0, 0, W, H);
      var L = root.getAttribute('data-theme') === 'light';
      for (var i = 0; i < F.length; i++) {
        var f = F[i];
        f.y += f.v; f.x += Math.sin(t * .0006 * f.w + f.p) * .35 * f.w;
        if (f.y > H + 10) F[i] = f = mk(false);
        if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10;
        c.globalAlpha = f.a; c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.2832); c.fill();
        if (L) { c.strokeStyle = 'rgba(110,150,215,.8)'; c.lineWidth = .8; c.stroke(); }
        if (f.r > 2.7) {
          c.strokeStyle = L ? 'rgba(110,150,215,.9)' : '#fff'; c.lineWidth = 1; c.beginPath();
          for (var j = 0; j < 3; j++) { var q = f.k + t * .0004 + j * 1.047, dx = Math.cos(q) * f.r * 2, dy = Math.sin(q) * f.r * 2; c.moveTo(f.x - dx, f.y - dy); c.lineTo(f.x + dx, f.y + dy); }
          c.stroke();
        }
      }
      c.globalAlpha = 1; if (!reduce) requestAnimationFrame(draw);
    }
    size(); addEventListener('resize', size); requestAnimationFrame(draw);
  })();

  /* ---------- trình phát nhạc ---------- */
  var IC = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.5" height="14" rx="1.5"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.5"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="2.5" height="14" rx="1"/><path d="M19 6.2v11.6a.8.8 0 0 1-1.2.7L9.4 12.7a.8.8 0 0 1 0-1.4l8.4-5.8a.8.8 0 0 1 1.2.7z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><rect x="16.5" y="5" width="2.5" height="14" rx="1"/><path d="M5 6.2v11.6a.8.8 0 0 0 1.2.7l8.4-5.8a.8.8 0 0 0 0-1.4L6.2 5.5A.8.8 0 0 0 5 6.2z"/></svg>',
    vol: '<svg class="vo" viewBox="0 0 24 24"><path d="M4 9.5v5h3.6l4.4 3.6V5.9L7.6 9.5H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><svg class="vm" viewBox="0 0 24 24"><path d="M4 9.5v5h3.6l4.4 3.6V5.9L7.6 9.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    note: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.8" fill="currentColor"/><circle cx="17.5" cy="16" r="2.8" fill="currentColor"/></svg>'
  };
  var KEY = 'younj-music', pref = {};
  try { pref = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) {} }

  var pl = el('div', 'xm-pl',
    '<button class="xm-disc" type="button" aria-label="Nhạc Giáng sinh"><span class="xm-vinyl"></span><span class="xm-eq"><i></i><i></i><i></i></span></button>' +
    '<div class="xm-tip">Chạm để bật nhạc Giáng sinh</div>' +
    '<div class="xm-panel glass" role="group" aria-label="Trình phát nhạc">' +
      '<div class="xm-top"><span class="xm-vinyl"></span><div class="xm-meta"><div class="xm-tt"></div><div class="xm-st">Nhạc Giáng sinh</div></div><button class="xm-x" type="button" aria-label="Đóng">×</button></div>' +
      '<input class="xm-seek" type="range" min="0" max="1000" value="0" aria-label="Tua bài hát">' +
      '<div class="xm-time"><span class="xm-cur">0:00</span><span class="xm-dur">0:00</span></div>' +
      '<div class="xm-ctl"><button class="xm-b xm-prev" type="button" aria-label="Bài trước">' + IC.prev + '</button>' +
      '<button class="xm-play" type="button" aria-label="Phát hoặc tạm dừng"><span class="pp">' + IC.play + '</span><span class="ps">' + IC.pause + '</span></button>' +
      '<button class="xm-b xm-next" type="button" aria-label="Bài sau">' + IC.next + '</button>' +
      '<button class="xm-b xm-mute" type="button" aria-label="Tắt hoặc bật tiếng">' + IC.vol + '</button></div>' +
      '<div class="xm-list"></div>' +
    '</div>');
  pl.dataset.open = '0'; pl.dataset.play = '0'; pl.dataset.tip = '0'; pl.dataset.mute = pref.mute ? '1' : '0';
  document.body.appendChild(pl);
  var $ = function (s) { return pl.querySelector(s); };
  var list = $('.xm-list');
  TRACKS.forEach(function (t, i) { var b = el('button', 'xm-li', '<i>' + (i + 1) + '</i><span>' + t.t + '</span>'); b.type = 'button'; b.onclick = function () { load(i, true); }; list.appendChild(b); });

  var aud = new Audio(); aud.preload = 'auto'; aud.volume = .7; aud.muted = !!pref.mute;
  var idx = 0, blocked = false, dragging = false;
  function fmt(s) { if (!isFinite(s)) return '0:00'; s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function ui() {
    $('.xm-tt').textContent = TRACKS[idx].t;
    [].forEach.call(list.children, function (b, i) { b.classList.toggle('on', i === idx); });
    if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: TRACKS[idx].t, artist: 'YOUNJKey · Giáng sinh' }); } catch (e) {} }
  }
  function setStatus(s) { $('.xm-st').textContent = s; }
  function tip(on) { pl.dataset.tip = on ? '1' : '0'; }
  function play() {
    var p = aud.play();
    if (p && p.then) p.then(function () { blocked = false; tip(false); }).catch(function (e) {
      if (e && e.name === 'NotAllowedError') { blocked = true; if (!pref.off) { tip(true); armGesture(); } }
      else setStatus('Không tải được bài hát, thử bài khác nhé');
    });
  }
  function load(i, go) {
    idx = (i + TRACKS.length) % TRACKS.length; aud.src = TRACKS[idx].u; ui(); setStatus('Nhạc Giáng sinh');
    $('.xm-seek').value = 0; $('.xm-seek').style.setProperty('--p', '0%'); $('.xm-cur').textContent = '0:00'; $('.xm-dur').textContent = '0:00';
    if (go) { pref.off = 0; save(); play(); }
  }
  function toggle() { if (aud.paused) { pref.off = 0; save(); play(); } else { pref.off = 1; save(); aud.pause(); } }
  aud.addEventListener('play', function () { pl.dataset.play = '1'; });
  aud.addEventListener('pause', function () { pl.dataset.play = '0'; });
  aud.addEventListener('ended', function () { load(idx + 1, true); });
  aud.addEventListener('error', function () { pl.dataset.play = '0'; setStatus('Không tải được bài hát, thử bài khác nhé'); });
  aud.addEventListener('loadedmetadata', function () { $('.xm-dur').textContent = fmt(aud.duration); });
  aud.addEventListener('timeupdate', function () {
    $('.xm-cur').textContent = fmt(aud.currentTime);
    if (!dragging && aud.duration) { var v = aud.currentTime / aud.duration * 1000; var s = $('.xm-seek'); s.value = v; s.style.setProperty('--p', (v / 10) + '%'); }
  });
  var seek = $('.xm-seek');
  seek.addEventListener('input', function () { dragging = true; seek.style.setProperty('--p', (seek.value / 10) + '%'); if (aud.duration) $('.xm-cur').textContent = fmt(seek.value / 1000 * aud.duration); });
  seek.addEventListener('change', function () { if (aud.duration) aud.currentTime = seek.value / 1000 * aud.duration; dragging = false; });
  $('.xm-play').onclick = toggle;
  $('.xm-prev').onclick = function () { load(idx - 1, true); };
  $('.xm-next').onclick = function () { load(idx + 1, true); };
  $('.xm-mute').onclick = function () { aud.muted = !aud.muted; pl.dataset.mute = aud.muted ? '1' : '0'; pref.mute = aud.muted ? 1 : 0; save(); };
  $('.xm-x').onclick = function () { pl.dataset.open = '0'; };
  $('.xm-disc').onclick = function () {
    if (blocked && !pref.off) { play(); }
    pl.dataset.open = pl.dataset.open === '1' ? '0' : '1';
  };
  document.addEventListener('pointerdown', function (e) { if (pl.dataset.open === '1' && !pl.contains(e.target)) pl.dataset.open = '0'; });

  /* trình duyệt chặn tự phát: chạm vào bất kỳ đâu là phát ngay */
  var armed = false;
  function armGesture() {
    if (armed) return; armed = true;
    var evs = ['pointerdown', 'touchend', 'keydown'];
    var h = function (e) {
      if (pl.contains(e.target)) return;
      evs.forEach(function (n) { document.removeEventListener(n, h, true); });
      armed = false; if (!pref.off && aud.paused) play();
    };
    evs.forEach(function (n) { document.addEventListener(n, h, true); });
  }

  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', function () { pref.off = 0; save(); play(); });
      navigator.mediaSession.setActionHandler('pause', function () { aud.pause(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { load(idx + 1, true); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { load(idx - 1, true); });
    } catch (e) {}
  }

  load(0, false);                       // mở trang là Holly Jolly Christmas trước
  if (!pref.off) play();                // tự phát; nếu bị chặn thì chờ chạm đầu tiên
})();
