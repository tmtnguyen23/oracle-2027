/* ==========================================================================
   THE 2027 ORACLE
   A deterministic, dependency-free fortune generator.
   Same input => same fortune, forever. Nothing leaves the browser.
   ========================================================================== */

/* ---------- Seeded randomness (FNV-1a + mulberry32) ---------- */
function makeRng(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967672;
  };
}

const rng = {
  pick: (r, arr) => arr[Math.floor(r() * arr.length)],
  int:  (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)),
  score:(r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)),
  unique(r, count, max) {
    const s = new Set();
    let guard = 0;
    while (s.size < count && guard++ < 500) s.add(rng.int(r, 1, max));
    return [...s].sort((a, b) => a - b);
  },
};

/* ---------- Base64 for unicode-safe URL state ---------- */
const encode = (obj) => {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin);
};
const decode = (b64) => {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
};

/* ==========================================================================
   CONTENT — edit these pools to retheme the whole app
   ========================================================================== */

const ORACLES = [
  { emoji: '📡', name: 'The Signal',        tagline: 'Something you stopped waiting for finally pings back.' },
  { emoji: '🔄', name: 'The Firmware Update',tagline: 'You are about to be rewritten. Mostly for the better.' },
  { emoji: '🐈‍⬛', name: 'The Quantum Cat',   tagline: 'Your plans exist in all states until someone asks about them.' },
  { emoji: '🤖', name: 'The Very Tired Robot',tagline:'Running on fumes and an unshakable sense of duty.' },
  { emoji: '🧹', name: 'The Roomba King',   tagline: 'Small circular victories. Embrace them.' },
  { emoji: '🌙', name: 'The Moon Modem',    tagline: 'Slow, romantic, occasionally drops the connection entirely.' },
  { emoji: '🧦', name: 'The Missing Sock',  tagline: 'One door closes. A suspiciously damp one opens.' },
  { emoji: '🎲', name: 'The Algorithm',     tagline: 'It has been watching you. It is, unexpectedly, impressed.' },
  { emoji: '☄️', name: 'The Comet',         tagline: 'Passes by rarely. This is one of those years.' },
  { emoji: '🛗', name: 'The Elevator',      tagline: 'Going up, technically. The button layout disagrees.' },
  { emoji: '🦆', name: 'The Rubber Duck',   tagline: 'The answer was in your pocket the entire time.' },
  { emoji: '⛈️', name: 'The Thundercloud',  tagline: 'Loud drama, immediately followed by something green.' },
  { emoji: '✍️', name: 'Autocorrect',       tagline: 'You will mean something completely different than you said.' },
  { emoji: '🌌', name: 'The Northern Lights',tagline: 'Proof the universe also experiments at 3am.' },
  { emoji: '🥯', name: 'The Bagel',         tagline: 'A hole in the middle. Structurally load-bearing.' },
  { emoji: '🔭', name: 'The Telescope',     tagline: 'You will see clearly something that is extremely far away and irrelevant.' },
  { emoji: '🧊', name: 'The Ice Cube',      tagline: 'Slow to change. Refuses to be rushed. Very cool about it.' },
  { emoji: '🚀', name: 'The Booster Stage', tagline: 'Enormous thrust, then detachment, which is the entire point.' },
];

const READINGS = [
  'The universe has filed your paperwork and misplaced it in a very specific way that will make sense by the third week. Trust the detour.',
  'A decision you have been circling for months turns out to be a five-minute decision wearing a trench coat. Cut through it.',
  'Someone who once doubted you will loudly be wrong about you in public. Accept the applause sideways.',
  'An old hobby resurfaces with better gear and unreasonable enthusiasm. This is not a midlife crisis. It is a mid-decade renaissance.',
  'You will be asked to be the sensible one. Decline. This is a formally recognized exception year.',
  'A conversation starting with "so I have some news" is not bad news. It is just news. Breathe through the first sentence.',
  'Your best idea of the year arrives mid-errand, fully formed, and you will forget it unless you write it down immediately.',
  'The universe rewards persistence in exactly one direction this year. Pick it before November and stop negotiating.',
  'Something you built for nobody ends up mattering enormously to exactly one person. Worth it.',
  'You will win an argument you should have lost, and it will feel strange for about a week.',
  'A small bureaucratic win — a form, a refund, a permission — turns out to unlock the whole year.',
  'Stop optimizing. Some things only work when they are slightly crooked and completely yours.',
];

const CATEGORIES = [
  {
    key: 'career', icon: '💼', label: 'Career & Ambition',
    texts: [
      'A project you nearly abandoned becomes the one everybody references.',
      'Someone above you finally learns your name. Use this responsibly.',
      'The promotion arrives dressed as an inconvenience. Take it anyway.',
      'Your side project and your day job start trading ideas at midnight.',
      'You will be the person who saved the deck. Make the deck worth saving.',
      'A job you were qualified for goes to a machine. You will be fine. The machine cannot do the fun part.',
      'Negotiate in the second week of a month. The calendar is on your side this time.',
      'You are due one (1) completely unreasonable offer from a stranger.',
    ],
  },
  {
    key: 'love', icon: '💫', label: 'Romance & Vibes',
    texts: [
      'Someone re-reads an old message and smiles like an idiot. You are the cause.',
      'A friendship deepens into something you did not know you were allowed to have.',
      'Your type changes this year in a way your friends will find very on-brand.',
      'Say the thing in the group chat. Especially the thing in the group chat.',
      'A slow burn arrives bearing snacks and emotional availability.',
      'You will be described accurately by someone who loves you. It stings, then settles.',
      'Reconnect with someone from a chapter you thought was closed.',
      'Single, and having the best unbothered stretch of your life.',
    ],
  },
  {
    key: 'money', icon: '💰', label: 'Money & Mystical Coinage',
    texts: [
      'A refund appears from a purchase you made in a different personality.',
      'You will find money in a coat. A coat you have not worn in years.',
      'Cancel one subscription. Gloat about the annual total for a week.',
      'A small, stupid, brilliant investment outperforms every serious one.',
      'Someone owes you money. They are about to be confronted by a spreadsheet.',
      'You will be talked into an expensive experience and will not regret a second of it.',
      'The universe offers one free lunch. Consume it with the seriousness it deserves.',
      'Buy the good version of the thing. This is the year the good version is justified.',
    ],
  },
  {
    key: 'adventure', icon: '🧭', label: 'Adventure & Mischief',
    texts: [
      'Book the ticket you keep screenshotting. Screenshotting is not planning.',
      'A wrong turn becomes the best day of the year. Wrong turns are underrated.',
      'Learn a skill purely because it seemed silly at a dinner party.',
      'You will be somewhere at an ungodly hour and remember why you like the planet.',
      'Say yes to the trip with the terrible weather forecast.',
      'Take the long way home. Literally. This year it counts as research.',
      'A stranger with a niche expertise changes how you see a whole region.',
      'Start the thing on a Tuesday. Tuesdays are secretly the most powerful day.',
    ],
  },
  {
    key: 'chaos', icon: '🌪️', label: 'Chaos Factor',
    texts: [
      'Expect one (1) fully unjustified act of cosmic slapstick. Survive with dignity.',
      'Something will break at the worst moment and be funny forever after.',
      'A minor animal takes a personal interest in your 2027 schedule.',
      'Your house will host a gathering you did not plan and will brag about.',
      'Technology betrays you exactly twice, both times in front of others.',
      'A phrase you dislike enters the global vocabulary. Do not fight it. Ride it.',
      'You will get briefly lost in an unfamiliar building and consider it a success.',
      'The year contains one perfectly good reason to buy a new hat.',
    ],
  },
];

const COLORS = [
  { name: 'Nebula Teal',       hex: '#2dd4bf' },
  { name: 'Rocket Rust',       hex: '#e2703a' },
  { name: 'Lunar Lilac',       hex: '#a78bfa' },
  { name: 'Comet Citrus',      hex: '#fbbf24' },
  { name: 'Deep Space Denim',  hex: '#60a5fa' },
  { name: 'Mars Mulled',       hex: '#f472b6' },
  { name: 'Aurora Apple',      hex: '#4ade80' },
  { name: 'Supernova Sunset',  hex: '#fb7185' },
  { name: 'Quantum Quartz',    hex: '#c084fc' },
  { name: 'Void Vanilla',      hex: '#efe9d8' },
];

const DAYS = ['a Monday', 'a Tuesday', 'Wednesday at 2:47pm', 'a Thursday',
  'Friday the 13th of May', 'a Saturday', 'Sunday morning',
  'the last Friday before winter'];

const OBJECTS = ['a very sharp pencil', 'a lukewarm thermos', 'a lucky keychain',
  'a notebook you are afraid to start', 'a pair of excellent socks',
  'a rock from a trip that did not happen', 'a slightly bent paperclip',
  'someone else\u2019s spare charger', 'a plant you have overwatered'];

const AVOIDS = ['deciding anything before coffee', 'explaining the plot of your project',
  'replying-all', 'the group project with no group', 'saying \u201cit is what it is\u201d',
  'assembling flat-pack furniture while tired', 'refreshing a page that is already refreshing',
  'arguing with an algorithm', 'predicting the weather out loud'];

const OMENS = [
  'Three birds in formation, moving suspiciously fast.',
  'Your phone hits 1% at the exact moment you need it.',
  'A song you dislike plays somewhere and it does not ruin your day.',
  'Someone uses your word correctly. It is a rare and moving sight.',
  'You find a pen that works on the first try.',
  'An elevator arrives immediately and nobody gets on.',
  'A stranger laughs at your joke within the first hour.',
  'The toast lands dry-side up. A genuine miracle.',
];

const WORDS = ['Persistence', 'Tango', 'Beta Version', 'Snacks', 'Lighthouse',
  'Reroute', 'Moonlight', 'Deadline (soft)', 'Turbulence', 'Kindness',
  'Semicolons', 'Second Breakfast', 'Wildcard', 'Blue Hour', 'Grass'];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

const MONTH_TEXTS = [
  'Ambitions set down on paper. Most survive contact with the year.',
  'A quiet month. Excellent for starting things nobody can see yet.',
  'Something ends so something roomier can begin.',
  'Rain, ideas, and one very good decision.',
  'Peak confidence. Use it to help someone else.',
  'Plans get rearranged. The good version survives.',
  'Sun, sand, and a decision about your schedule.',
  'An unlikely mentor appears in an unlikely place.',
  'The turning point. It feels like a Tuesday.',
  'Momentum. Do not explain it to anyone.',
  'Slow down on purpose. It is a strategy.',
  'Everything lands at once. Survive, then celebrate.',
];

/* ==========================================================================
   FORTUNE BUILDER
   ========================================================================== */
function buildFortune(input) {
  const seed = `${input.name}|${input.dob}|${input.topic}|${input.question}|2027`;
  const r = makeRng(seed);

  const oracle = rng.pick(r, ORACLES);

  const categories = CATEGORIES.map((cat, i) => ({
    icon: cat.icon,
    label: cat.label,
    score: rng.score(r, 31, 99),
    text: rng.pick(r, cat.texts),
  }));

  const color = rng.pick(r, COLORS);

  return {
    name: input.name,
    topic: input.topic,
    dob: input.dob,
    question: input.question,
    oracle,
    reading: rng.pick(r, READINGS),
    categories,
    numbers: rng.unique(r, 5, 49),
    color,
    day: rng.pick(r, DAYS),
    object: rng.pick(r, OBJECTS),
    avoid: rng.pick(r, AVOIDS),
    omen: rng.pick(r, OMENS),
    word: rng.pick(r, WORDS),
    months: MONTHS.map((m) => ({ name: m, text: rng.pick(r, MONTH_TEXTS) })),
  };
}

/* ==========================================================================
   RENDERING
   ========================================================================== */
const $ = (sel) => document.querySelector(sel);
const els = {
  form: $('#oracleForm'), name: $('#name'), dob: $('#dob'),
  topic: $('#topic'), question: $('#question'),
  formPanel: $('#formPanel'), result: $('#result'),
  greeting: $('#greeting'), card: $('#oracleCard'), cardHint: $('#cardHint'),
  cardEmoji: $('#cardEmoji'), cardName: $('#cardName'), cardTagline: $('#cardTagline'),
  reading: $('#readingText'), bars: $('#bars'), kit: $('#kit'),
  months: $('#months'), status: $('#status'),
  copyLink: $('#copyLink'), copyText: $('#copyText'),
  shareBtn: $('#shareBtn'), againBtn: $('#againBtn'),
  surpriseBtn: $('#surpriseBtn'),
};

let current = null;

function render(f) {
  current = f;

  els.greeting.textContent = `${f.name}, the stars have reviewed your case file.`;
  els.cardEmoji.textContent = f.oracle.emoji;
  els.cardName.textContent = f.oracle.name;
  els.cardTagline.textContent = f.oracle.tagline;
  els.reading.textContent = f.reading;

  // Flip card resets each time
  els.card.classList.remove('flipped');
  els.cardHint.classList.remove('gone');

  // Bars
  els.bars.innerHTML = '';
  f.categories.forEach((c) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="bar-top">
        <span class="bar-label">${c.icon} ${c.label}</span>
        <span class="bar-score">${c.score}</span>
      </div>
      <div class="bar-track"><div class="bar-fill"></div></div>
      <p class="bar-text">${c.text}</p>`;
    els.bars.appendChild(li);
  });

  // Kit
  const kitItems = [
    { key: 'Lucky numbers', html: `<div class="nums">${f.numbers.map(n => `<span class="num">${n}</span>`).join('')}</div>` },
    { key: 'Lucky color',   html: `<p class="kit-val"><span class="swatch" style="background:${f.color.hex}"></span>${f.color.name}</p>` },
    { key: 'Lucky day',     html: `<p class="kit-val">${f.day}</p>` },
    { key: 'Power word',    html: `<p class="kit-val">${f.word}</p>` },
    { key: 'Carry with you',html: `<p class="kit-val">${f.object}</p>` },
    { key: 'Avoid in 2027', html: `<p class="kit-val">${f.avoid}</p>` },
    { key: 'Watch for',     html: `<p class="kit-val">${f.omen}</p>` },
  ];
  els.kit.innerHTML = kitItems.map(i =>
    `<div class="kit-item"><p class="kit-key">${i.key}</p>${i.html}</div>`).join('');

  // Months
  els.months.innerHTML = f.months.map(m =>
    `<div class="month"><p class="month-name">${m.name}</p><p class="month-text">${m.text}</p></div>`).join('');

  // Show result, hide form
  els.result.hidden = false;
  els.formPanel.hidden = true;
  els.result.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Animate bars after paint
  requestAnimationFrame(() => requestAnimationFrame(() => {
    els.bars.querySelectorAll('.bar-fill').forEach((el, i) => {
      el.style.width = f.categories[i].score + '%';
    });
  }));
}

/* ---------- Share link (inputs only, since output is deterministic) ---------- */
function shareUrl(f) {
  const base = location.origin + location.pathname + location.search;
  return `${base}#f=${encode({ n: f.name, d: f.dob, t: f.topic, q: f.question })}`;
}

function shareText(f) {
  return [
    `🔮 The 2027 Oracle says:`,
    `${f.name} draws ${f.oracle.emoji} ${f.oracle.name} — ${f.oracle.tagline}`,
    ``,
    `Lucky numbers: ${f.numbers.join(', ')}`,
    `Lucky color: ${f.color.name}`,
    `Power word: ${f.word}`,
    ``,
    `Get yours: `,
  ].join('\n');
}

function flash(msg) {
  els.status.textContent = msg;
  clearTimeout(flash._t);
  flash._t = setTimeout(() => { els.status.textContent = ''; }, 2400);
}

async function copy(str, okMsg) {
  try {
    await navigator.clipboard.writeText(str);
    flash(okMsg);
  } catch {
    // Fallback for non-HTTPS / older browsers
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); flash(okMsg); }
    catch { flash('Copy failed — select the text manually.'); }
    ta.remove();
  }
}

/* ==========================================================================
   CARD FLIP
   ========================================================================== */
function flipCard() {
  if (els.card.classList.contains('flipped')) return;
  els.card.classList.add('flipped');
  els.cardHint.classList.add('gone');
  setTimeout(launchConfetti, 350);
}
els.card.addEventListener('click', flipCard);
els.card.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCard(); }
});

/* ==========================================================================
   EVENTS
   ========================================================================== */
els.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = els.name.value.trim();
  if (!name) {
    els.name.focus();
    flash('The oracle requires a name. Any name. Even \u201cAnon.\u201d');
    return;
  }
  const input = {
    name, dob: els.dob.value, topic: els.topic.value,
    question: els.question.value.trim(),
  };
  history.replaceState(null, '', `#f=${encode(input)}`);
  render(buildFortune(input));
});

els.surpriseBtn.addEventListener('click', () => {
  els.name.value = ['Zaphod', 'Mx. Wafflehouse', 'Cosmo Renard', 'The Adjacent One',
    'Blorbo the Brave', 'Professor Quill', 'Nova Sanderson'][Math.floor(Math.random() * 7)];
  els.form.requestSubmit();
});

els.againBtn.addEventListener('click', () => {
  els.result.hidden = true;
  els.formPanel.hidden = false;
  history.replaceState(null, '', location.pathname + location.search);
  els.name.focus();
  els.formPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

els.copyLink.addEventListener('click', () => {
  if (current) copy(shareUrl(current), 'Link copied — send it to someone who needs 2027 guidance.');
});

els.copyText.addEventListener('click', () => {
  if (current) copy(shareText(current), 'Reading copied.');
});

if (navigator.share) {
  els.shareBtn.hidden = false;
  els.shareBtn.addEventListener('click', () => {
    if (!current) return;
    navigator.share({
      title: 'The 2027 Oracle',
      text: shareText(current),
      url: shareUrl(current),
    }).catch(() => {});
  });
}

/* ---------- Restore shared fortune from URL ---------- */
(function restore() {
  const m = location.hash.match(/[#&]f=([^&]+)/);
  if (!m) return;
  try {
    const s = decode(decodeURIComponent(m[1]));
    els.name.value = s.n || '';
    els.dob.value = s.d || '';
    els.topic.value = s.t || 'everything';
    els.question.value = s.q || '';
    render(buildFortune({
      name: s.n || 'Anonymous', dob: s.d, topic: s.t || 'everything', q: s.q,
    }) && buildFortune({ name: s.n || 'Anonymous', dob: s.d, topic: s.t || 'everything', question: s.q }));
  } catch (err) {
    console.warn('Could not decode shared fortune:', err);
  }
})();

/* ==========================================================================
   STARFIELD
   ========================================================================== */
(function starfield() {
  const canvas = $('#starfield');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars = [], w, h, raf;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    const count = Math.min(180, Math.floor((innerWidth * innerHeight) / 9000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: (Math.random() * 1.3 + 0.3) * dpr,
      a: Math.random(),
      s: Math.random() * 0.014 + 0.003,
      vy: (Math.random() * 0.06 + 0.01) * dpr,
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const st of stars) {
      st.a += st.s;
      st.y += st.vy;
      if (st.y > h + 2) st.y = -2;
      const alpha = 0.35 + Math.sin(st.a) * 0.35;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(226, 222, 255, ${Math.max(0.06, alpha)})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }

  resize();
  addEventListener('resize', resize);
  if (reduce) {
    ctx.clearRect(0, 0, w, h);
    stars.forEach(st => {
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(226,222,255,.4)';
      ctx.fill();
    });
  } else {
    frame();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduce) frame();
  });
})();

/* ==========================================================================
   CONFETTI
   ========================================================================== */
function launchConfetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = $('#confetti');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';

  const palette = ['#a78bfa', '#2dd4bf', '#fb7185', '#fbbf24', '#60a5fa', '#ffffff'];
  const parts = Array.from({ length: 130 }, () => ({
    x: (innerWidth / 2) * dpr + (Math.random() - 0.5) * innerWidth * 0.5 * dpr,
    y: (innerHeight * 0.35) * dpr,
    vx: (Math.random() - 0.5) * 11 * dpr,
    vy: (Math.random() * -12 - 3) * dpr,
    w: (Math.random() * 7 + 4) * dpr,
    h: (Math.random() * 4 + 3) * dpr,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.35,
    color: palette[Math.floor(Math.random() * palette.length)],
    life: 1,
  }));

  const gravity = 0.32 * dpr;
  let raf;
  (function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = 0;
    for (const p of parts) {
      p.vy += gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      p.rot += p.vr;
      if (p.y > canvas.height + 60) p.life = 0;
      if (p.life <= 0) continue;
      alive++;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.min(1, p.life);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (alive > 0) raf = requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })();
}