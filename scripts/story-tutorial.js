// "How to fit a photo to a Story" tutorial: a button under the gallery link that opens a modal with an
// animated phone. Only on events that have "storyTutorial" in event.json.
// The whole animation is one function of time, render(t), so pausing, resuming and jumping are exact.

const CROP_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 2v16h16M2 6h16v16"/></svg>`;
const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const EDIT_ICON = icon('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>');
const HEART_ICON = icon('<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>');
const TRASH_ICON = icon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>');
const LIGHT_ICON = icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>');
const FILTER_ICON = icon('<circle cx="9" cy="10" r="6"/><circle cx="15" cy="14" r="6"/>');
const CLOSE_ICON = icon('<path d="M6 6l12 12M18 6L6 18"/>');
const PREV_ICON = icon('<path d="M9 5l7 7-7 7"/>'); // RTL: previous points right
const NEXT_ICON = icon('<path d="M15 5l-7 7 7 7"/>');
const RESTART_ICON = icon('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/>');

// ms: length of each step. Together they are one loop of about 15 seconds.
const STEPS = [
  { ms: 2300, title: 'פתחו את התמונה בגלריה', text: 'בחרו את התמונה שהורדתם לטלפון.' },
  { ms: 2100, title: 'לחצו על עריכה', text: 'הכפתור נמצא ליד התמונה, בגלריה של הטלפון.' },
  { ms: 2300, title: 'בחרו בכלי החיתוך', text: 'סביב התמונה תופיע מסגרת.' },
  { ms: 2700, title: 'בחרו ביחס 9:16', text: 'זה היחס האנכי שמתאים לסטורי.' },
  { ms: 2600, title: 'מקמו את השחקן בפריים', text: 'גררו עד שהשחקן נמצא במרכז המסגרת.' },
  { ms: 3300, title: 'שמרו והעלו לסטורי', text: 'התמונה מוכנה ותמלא את כל המסך.' },
];

// The phone is drawn in em: its screen is 23em x 42em, and the 3:2 photo is 23em x 15.333em.
export const STORY_CSS = `
.story-open{margin-top:1.1rem;display:inline-flex;align-items:center;justify-content:center;gap:.55rem;min-height:44px;padding:.55rem 1.15rem;border-radius:999px;
border:1px solid var(--line);background:rgba(244,241,234,.05);color:var(--fg);font:inherit;font-size:.9rem;font-weight:500;cursor:pointer;transition:background-color .25s,border-color .25s}
.story-open[hidden]{display:none}
.story-open:hover{background:rgba(244,241,234,.1);border-color:rgba(244,241,234,.4)}
.story-open.red{background:#d3122a;border-color:#d3122a;color:#fff;font-weight:600}
.story-open.red:hover{background:#b80f24;border-color:#b80f24}
.story-open svg{width:18px;height:18px;flex:none}
.story{width:min(420px,calc(100vw - 1.5rem));max-height:calc(100vh - 1.5rem);max-height:calc(100dvh - 1.5rem);margin:auto;padding:0;border:1px solid var(--line);border-radius:22px;
background:#141414;color:var(--fg);text-align:center;box-shadow:0 40px 80px -20px #000;overflow:hidden auto;overscroll-behavior:contain}
.story::backdrop{background:rgba(5,5,5,.78);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.story-in{position:relative;padding:1.15rem 1rem 1rem}
.story h2{margin:0;padding:0 2.6rem;font-size:1.08rem;font-weight:700;line-height:1.35;text-wrap:balance}
.story-x{position:absolute;top:.4rem;inset-inline-end:.4rem;width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:50%;background:none;color:var(--muted);cursor:pointer}
.story-x:hover{color:var(--fg)}
.story-x svg{width:22px;height:22px}
.story-open:focus-visible,.story button:focus-visible{outline:2px solid var(--fg);outline-offset:2px}
.story-segs{display:flex;gap:4px;margin:.35rem 0 .2rem}
.story-segs button{flex:1;height:44px;padding:0;border:0;border-radius:8px;background:none;cursor:pointer;display:flex;align-items:center}
.story-segs i{display:block;width:100%;height:4px;border-radius:4px;background:rgba(244,241,234,.2);overflow:hidden}
.story-segs b{display:block;height:100%;background:var(--fg);transform-origin:right;transform:scaleX(0)}
.phone{--w:clamp(150px,27vh,236px);--w:clamp(150px,27svh,236px);direction:ltr;width:calc(var(--w) + 10px);margin:0 auto;padding:5px;border-radius:calc(var(--w)*.13);background:#34343a;box-shadow:0 18px 40px -14px #000,inset 0 0 0 1px rgba(255,255,255,.12)}
.screen{position:relative;font-size:calc(var(--w)/23);line-height:1.2;width:23em;height:42em;border-radius:2.6em;background:#000;color:#fff;overflow:hidden;user-select:none;-webkit-user-select:none}
.screen svg{display:block;width:2em;height:2em}
.screen .cam{position:absolute;z-index:6;top:.9em;left:50%;width:1em;height:1em;margin-left:-.5em;border-radius:50%;background:#1b1b1f}
.screen .layer{position:absolute;inset:0}
.screen .grid-ui{padding:3.2em .6em 0;background:#000;z-index:1}
.screen .grid-ui p{margin:0 .5em .7em;font-size:1.35em;font-weight:700;text-align:right}
.screen .tiles{display:grid;grid-template-columns:1fr 1fr;gap:.5em}
.screen .tiles img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;border-radius:.6em}
.screen .stage{position:absolute;z-index:2;left:0;top:11.333em;width:23em;height:15.333em;overflow:hidden;will-change:transform}
.screen .stage img{width:100%;height:100%;object-fit:cover}
.screen .frame{position:absolute;top:0;left:0;width:100%;height:100%}
.screen .lines{position:absolute;inset:0;border:.1em solid #fff;
background:linear-gradient(#fff9,#fff9) 33.33% 0/1px 100%,linear-gradient(#fff9,#fff9) 66.66% 0/1px 100%,linear-gradient(#fff9,#fff9) 0 33.33%/100% 1px,linear-gradient(#fff9,#fff9) 0 66.66%/100% 1px;background-repeat:no-repeat}
.screen .lines i{position:absolute;width:1.5em;height:1.5em;border:0 solid #fff}
.screen .lines i:nth-child(1){top:0;left:0;border-width:.32em 0 0 .32em}
.screen .lines i:nth-child(2){top:0;right:0;border-width:.32em .32em 0 0}
.screen .lines i:nth-child(3){bottom:0;left:0;border-width:0 0 .32em .32em}
.screen .lines i:nth-child(4){bottom:0;right:0;border-width:0 .32em .32em 0}
.screen .bar{position:absolute;z-index:3;left:0;right:0;display:flex;align-items:center;justify-content:space-around}
.screen .bottom{bottom:1.6em;height:4.4em;padding:0 1em;color:#c9c9cf}
.screen .top{top:2.8em;height:3em;padding:0 1em;justify-content:space-between;font-size:1.05em;font-weight:600}
.screen .tool{display:flex;flex-direction:column;align-items:center;gap:.25em;min-width:4.6em;padding:.5em .3em .4em;border-radius:1em}
.screen .tool span{font-size:.95em}
.screen .hot{position:relative;z-index:0}
.screen .hot::before{content:"";position:absolute;z-index:-1;inset:0;border-radius:inherit;background:var(--accent);opacity:var(--on,0)!important}
.screen .save{padding:.4em 1em;border-radius:2em}
.screen .chips{bottom:6.8em;height:2.6em;padding:0 .8em;color:#c9c9cf;font-weight:600}
.screen .chips span{padding:.45em .85em;border-radius:2em}
.screen .hot.lit{color:var(--on-accent)}
.screen .done{position:absolute;z-index:4;left:50%;bottom:5em;width:11em;margin-left:-5.5em;padding:.6em 0;border-radius:2em;background:var(--accent);color:var(--on-accent);font-weight:700;direction:rtl}
.screen .finger{position:absolute;z-index:5;left:0;top:0;width:3.4em;height:3.4em;margin:-1.7em 0 0 -1.7em;border-radius:50%;background:rgba(255,255,255,.42);border:.18em solid rgba(255,255,255,.95);box-shadow:0 .2em 1em rgba(0,0,0,.5)}
.screen .home{position:absolute;z-index:6;bottom:.6em;left:50%;width:8em;height:.35em;margin-left:-4em;border-radius:1em;background:#fffc}
.story-cap{min-height:4.9rem;margin-top:.75rem}
.story-cap span{font-size:.75rem;color:var(--muted)}
.story-cap h3{margin:.1rem 0 .15rem;font-size:1.05rem;font-weight:700}
.story-cap p{margin:0;font-size:.9rem;color:#d6d2ca}
.story-ctl{display:flex;justify-content:center;gap:.5rem;margin-top:.4rem}
.story-ctl button{min-width:44px;height:44px;padding:0 .85rem;display:inline-flex;align-items:center;justify-content:center;gap:.4rem;border:1px solid rgba(244,241,234,.28);border-radius:999px;background:none;color:var(--fg);font:inherit;font-size:.88rem;cursor:pointer}
.story-ctl button:hover{background:rgba(244,241,234,.07)}
.story-ctl .story-play{min-width:92px;font-weight:600}
.story-ctl svg{width:18px;height:18px;flex:none}
.story-note{margin:.8rem auto 0;max-width:42ch;font-size:.75rem;line-height:1.5;color:var(--muted);text-wrap:balance}
@media (max-height:700px){.phone{--w:clamp(112px,22vh,236px);--w:clamp(112px,22svh,236px)}.story-in{padding:.7rem .9rem .7rem}.story-x{top:.1rem}.story h2{font-size:.98rem}.story-segs{margin:0}.story-segs button{height:36px}
.story-cap{min-height:4.5rem;margin-top:.5rem}.story-note{margin-top:.5rem;font-size:.7rem}}
@media (max-width:350px){.story h2{padding:0 2.2rem;font-size:.92rem}.story-ctl{gap:.35rem}.story-ctl [data-a=restart] span{display:none}}
`;

export const storyButton = (e) => (e.story
  ? `\n<button class="story-open${e.storyTutorial.red ? ' red' : ''} up" id="story-open" type="button" aria-haspopup="dialog" hidden>${CROP_ICON}<span>איך להתאים תמונה לסטורי?</span></button>`
  : '');

// e.story: { file, thumbs: [file...], pick: index of the photo in thumbs, left: crop start (0..0.625 of the width),
// from: where the crop starts before it is dragged (optional, default is the middle of the photo) }
export function storyDialog(e) {
  const s = e.story;
  if (!s) return '';
  const tool = (svg, label, attrs = '') => `<div class="tool${attrs ? ' hot' : ''}"${attrs}>${svg}<span>${label}</span></div>`;
  return `<dialog class="story" id="story" aria-labelledby="story-title" data-left="${s.left}" data-pick="${s.pick}"${s.from == null ? '' : ` data-from="${s.from}"`}>
<div class="story-in">
<h2 id="story-title">התמונה שלכם, בגודל שמתאים לסטורי</h2>
<div class="story-segs" role="group" aria-label="שלבי ההדרכה">${STEPS.map((x, i) => `<button type="button" aria-label="שלב ${i + 1}: ${x.title}"><i><b></b></i></button>`).join('')}</div>
<div class="phone" role="img" aria-label="הדגמה מונפשת: חיתוך תמונת כדורגל לרוחב ליחס אנכי 9:16 בגלריה של הטלפון"><div class="screen" aria-hidden="true">
<div class="layer grid-ui" data-p="grid"><p>גלריה</p><div class="tiles">${s.thumbs.map((f) => `<img data-src="${f}" width="240" height="300" alt="">`).join('')}</div></div>
<div class="stage" data-p="stage"><img data-src="${s.file}" width="1600" height="1067" alt=""><div class="frame" data-p="frame"><div class="lines" data-p="lines"><i></i><i></i><i></i><i></i></div></div></div>
<div class="bar bottom" data-p="view">${tool(HEART_ICON, 'אהבתי')}${tool(EDIT_ICON, 'עריכה', ' data-p="edit"')}${tool(TRASH_ICON, 'מחיקה')}</div>
<div class="bar top" data-p="etop"><span>ביטול</span><span class="save hot" data-p="save">שמירה</span></div>
<div class="bar chips" data-p="chips"><span>מקורי</span><span>1:1</span><span>4:5</span><span class="hot" data-p="ratio">9:16</span></div>
<div class="bar bottom" data-p="tools">${tool(LIGHT_ICON, 'תאורה')}${tool(CROP_ICON, 'חיתוך', ' data-p="crop"')}${tool(FILTER_ICON, 'פילטרים')}</div>
<div class="done" data-p="done">✓ מוכן לסטורי</div>
<div class="finger" data-p="finger"></div><i class="cam"></i><i class="home"></i>
</div></div>
<div class="story-cap" id="story-cap" aria-atomic="true"><span></span><h3></h3><p></p></div>
<div class="story-ctl">
<button type="button" data-a="prev" aria-label="השלב הקודם">${PREV_ICON}</button>
<button type="button" data-a="play" class="story-play" autofocus></button>
<button type="button" data-a="restart" aria-label="התחלה מחדש">${RESTART_ICON}<span>מהתחלה</span></button>
<button type="button" data-a="next" aria-label="השלב הבא">${NEXT_ICON}</button>
</div>
<p class="story-note">מיקום הכפתורים עשוי להשתנות בהתאם לסוג המכשיר. אין צורך בהורדת אפליקציה נוספת.</p>
<button type="button" class="story-x" data-a="close" aria-label="סגירה">${CLOSE_ICON}</button>
</div>
</dialog>`;
}

// Runs in the browser. Styles are set as !important because the page's reduced-motion rule
// overrides opacity and transform on every element.
function storyClient(STEPS) {
  const dlg = document.getElementById('story');
  const btn = document.getElementById('story-open');
  if (!dlg || !btn || !dlg.showModal) return;
  btn.hidden = false;
  const P = {};
  dlg.querySelectorAll('[data-p]').forEach((n) => { P[n.dataset.p] = n; });
  const segs = [...dlg.querySelectorAll('.story-segs button')];
  const cap = document.getElementById('story-cap');
  const playBtn = dlg.querySelector('[data-a=play]');
  const LEFT = +dlg.dataset.left;
  const PICK = +dlg.dataset.pick;
  const W = 23; const PH = W / 1.5; const CROP = 0.375; // 9:16 of a 3:2 photo = 37.5% of its width
  const FROM = dlg.dataset.from ? +dlg.dataset.from : (1 - CROP) / 2;
  const ZOOM = 2.3;
  const start = []; let total = 0;
  STEPS.forEach((s) => { start.push(total); total += s.ms; });
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let t = 0; let playing = false; let stopAt = 0; let raf = 0; let last = 0; let shown = -1;

  const set = (n, k, v) => n.style.setProperty(k, v, 'important');
  const show = (n, o) => { set(n, 'opacity', o); set(n, 'visibility', o > 0 ? 'visible' : 'hidden'); };
  const lin = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const ease = (x, a, b) => { const p = lin(x, a, b); return p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2; };
  const stepAt = (x) => { let i = STEPS.length - 1; while (i && x < start[i]) i--; return i; };
  const lit = (n, o) => { n.style.setProperty('--on', o); n.classList.toggle('lit', o > 0.5); };

  // Where the finger taps (in em on the phone screen)
  const tile = { x: PICK % 2 ? 17 : 6, y: PICK > 1 ? 26 : 12 };
  const TAPS = [
    { at: 1000, x: tile.x, y: tile.y },
    { at: start[1] + 900, x: 11.5, y: 38 },
    { at: start[2] + 800, x: 11.5, y: 38 },
    { at: start[3] + 800, x: 19.4, y: 33.9 },
    { at: start[5] + 700, x: 19.2, y: 4.6 },
  ];

  function render(x) {
    const [, s1, s2, s3, s4, s5] = start;
    const open = ease(x, 1100, 1700);
    const editor = lin(x, s1 + 1050, s1 + 1400);
    const cropOn = lin(x, s2 + 950, s2 + 1300);
    const portrait = ease(x, s3 + 950, s3 + 1950);
    const drag = ease(x, s4 + 750, s4 + 1800);
    const save = lin(x, s5 + 750, s5 + 1100);
    const grow = ease(x, s5 + 950, s5 + 1950);

    show(P.grid, 1 - lin(x, 1300, 1700));
    // Photo: grows out of its thumbnail, and at the end the crop itself grows to a full-height portrait
    const small = 0.45 + 0.55 * open;
    const centre = (LEFT + CROP / 2 - 0.5) * W;
    const dx = (tile.x - W / 2) * (1 - open) - centre * ZOOM * grow;
    const dy = (tile.y - 19) * (1 - open) + 2 * grow;
    show(P.stage, lin(x, 1080, 1250));
    set(P.stage, 'transform', `translate(${dx}em,${dy}em) scale(${small * (1 + (ZOOM - 1) * grow)})`);
    // Crop frame: full photo -> 9:16 at its start position -> 9:16 around the player
    const w = 1 - (1 - CROP) * portrait;
    const left = FROM * portrait + (LEFT - FROM) * drag;
    set(P.frame, 'width', `${w * 100}%`);
    set(P.frame, 'left', `${left * 100}%`);
    set(P.frame, 'box-shadow', `0 0 0 40em rgba(0,0,0,${cropOn * (0.62 + 0.38 * save)})`);
    show(P.lines, cropOn * (1 - save));
    set(P.stage, 'clip-path', save === 1 ? `inset(0 ${(1 - w - left) * 100}% 0 ${left * 100}%)` : 'none');

    show(P.view, open * (1 - editor));
    show(P.etop, editor * (1 - save));
    show(P.tools, editor * (1 - save));
    show(P.chips, cropOn * (1 - save));
    lit(P.edit, lin(x, s1 + 850, s1 + 950));
    lit(P.crop, lin(x, s2 + 750, s2 + 850));
    lit(P.ratio, lin(x, s3 + 750, s3 + 850));
    lit(P.save, lin(x, s5 + 650, s5 + 750));
    const done = ease(x, s5 + 1900, s5 + 2250);
    show(P.done, done);
    set(P.done, 'transform', `translateY(${(1 - done) * 1.5}em)`);

    // Finger
    let f = { o: 0, x: 0, y: 0, s: 1 };
    TAPS.forEach((k) => {
      if (x < k.at - 550 || x > k.at + 400) return;
      const come = ease(x, k.at - 550, k.at - 120);
      const press = lin(x, k.at - 120, k.at) - lin(x, k.at + 80, k.at + 220);
      f = { o: come * (1 - lin(x, k.at + 200, k.at + 400)), x: k.x, y: k.y + 3 * (1 - come), s: 1.1 - 0.35 * press };
    });
    if (x > s4 + 250 && x < s4 + 2250) {
      const p = lin(x, s4 + 250, s4 + 600);
      f = { o: p * (1 - lin(x, s4 + 1950, s4 + 2250)), x: (left + w / 2) * W, y: 19 + PH / 4, s: 1.1 - 0.25 * p };
    }
    show(P.finger, f.o);
    set(P.finger, 'transform', `translate(${f.x}em,${f.y}em) scale(${f.s})`);
  }

  function draw() {
    const i = stepAt(t);
    const end = start[i] + STEPS[i].ms;
    render(media.matches ? end - 1 : t); // reduced motion: still pictures, the result of each step
    segs.forEach((b, k) => set(b.querySelector('b'), 'transform', `scaleX(${k < i ? 1 : k > i ? 0 : media.matches ? 1 : lin(t, start[i], end - 1)})`));
    if (i !== shown) {
      shown = i;
      segs.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      cap.children[0].textContent = `שלב ${i + 1} מתוך ${STEPS.length}`;
      cap.children[1].textContent = STEPS[i].title;
      cap.children[2].textContent = STEPS[i].text;
    }
  }
  function tick(now) {
    t += Math.min(now - last, 100); // no jump after the tab was in the background
    last = now;
    if (stopAt && t >= stopAt) { t = stopAt - 1; pause(); } else if (t >= total) t %= total;
    draw();
    if (playing) raf = requestAnimationFrame(tick);
  }
  function label() {
    playBtn.textContent = playing ? 'השהיה' : 'המשך';
    cap.setAttribute('aria-live', playing && !stopAt ? 'off' : 'polite'); // do not read out every loop
  }
  function pause() { playing = false; cancelAnimationFrame(raf); label(); }
  function play(until) {
    cancelAnimationFrame(raf);
    stopAt = until || 0; playing = true; last = performance.now(); label();
    raf = requestAnimationFrame(tick);
  }
  // Jumping to a step plays that step once and stays on its result
  function go(i) {
    const k = (i + STEPS.length) % STEPS.length;
    t = start[k];
    if (media.matches) { pause(); cap.setAttribute('aria-live', 'polite'); } else play(start[k] + STEPS[k].ms);
    draw();
  }
  function restart() { t = 0; play(); draw(); }

  btn.addEventListener('click', () => {
    dlg.querySelectorAll('img[data-src]').forEach((m) => { m.src = m.dataset.src; m.removeAttribute('data-src'); });
    document.documentElement.style.overflow = 'hidden';
    dlg.showModal();
    dlg.scrollTop = 0;
    if (media.matches) { t = 0; stopAt = 0; pause(); draw(); } else restart();
  });
  dlg.addEventListener('close', () => { pause(); document.documentElement.style.overflow = ''; btn.focus(); });
  dlg.addEventListener('click', (ev) => {
    if (ev.target === dlg) { dlg.close(); return; }
    const b = ev.target.closest('button');
    if (!b) return;
    const i = segs.indexOf(b);
    if (i >= 0) go(i);
    else if (b.dataset.a === 'close') dlg.close();
    else if (b.dataset.a === 'prev') go(stepAt(t) - 1);
    else if (b.dataset.a === 'next') go(stepAt(t) + 1);
    else if (b.dataset.a === 'restart') restart();
    else if (playing) pause();
    else play();
  });
  dlg.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(stepAt(t) + 1); } // RTL
    if (ev.key === 'ArrowRight') { ev.preventDefault(); go(stepAt(t) - 1); }
  });
}
export const STORY_SCRIPT = `(${storyClient})(${JSON.stringify(STEPS)});`;
