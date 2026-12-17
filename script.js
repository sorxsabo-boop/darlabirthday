const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const el = (tag, cls, text = '') => {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  return e;
};

const LETTER = `To my favourite girl Darla ❤️

I hope you never stop believing in yourself because you're capable of so much more than you think. You're talented hardworking smart and genuinely amazing. I know you're going to achieve everything you've ever dreamed of and make your mom and dad proud. Never let anyone make you doubt your worth or your abilities. Keep growing keep smiling and keep being the wonderful person you are. I'll always be rooting for you and I hope life gives you all the happiness you deserve 🥹🌷

Happy birthdayyy Darla ❤️`;

/* floating background, different for each phase */
const SKY = {
  intro: ['💗', '🌸', 'dot', '💕', 'dot'],
  lily: ['🦋', '🌸', 'dot', '🍃'],
  pizza: ['🍕', '🍅', '🧀', '✨'],
  rose: ['🌹', '🦋', '💖', 'dot', '🥀'],
  letter: ['💖', '🎊', '🦋', '🌸', '🎉', 'dot']
};
function sky(name) {
  const box = $('#sky');
  box.textContent = '';
  for (let i = 0; i < 18; i++) {
    let t = SKY[name][i % SKY[name].length];
    if (name === 'rose' && t === '🥀') t = '❤️';
    const b = el('b', t === 'dot' ? 'dot' : t === '🦋' ? 'fly' : '', t === 'dot' ? '' : t);
    if (/💗|💕|💖|❤️|dot/.test(t)) b.classList.add('up');
    b.style.cssText = `left:${rand(0, 95)}%;font-size:${rand(13, 25)}px;animation-duration:${rand(9, 18)}s;animation-delay:-${rand(0, 15)}s`;
    box.append(b);
  }
}

function burst(x, y, items = ['✨', '🌸', '💖'], n = 10) {
  for (let i = 0; i < n; i++) {
    const b = el('b', 'burst', items[i % items.length]);
    b.style.cssText = `left:${x}px;top:${y}px;--x:${rand(-110, 110)}px;--y:${rand(-130, 100)}px`;
    document.body.append(b);
    setTimeout(() => b.remove(), 1200);
  }
}
const burstAt = (node, items, n) => {
  const r = node.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, items, n);
};

function go(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === name));
  document.body.dataset.s = name;
  $('#restart').classList.toggle('hidden', name === 'intro');
  scrollTo(0, 0);
  sky(name);
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));

/* CSS-drawn flowers */
function flower(type, i, tag = 'button') {
  const f = el(tag, `flower ${type}${i % 2 ? ' pink' : ''}`);
  const petals = type === 'lily' ? 6 : 5;
  for (let n = 0; n < petals; n++) {
    const p = el('span', '');
    p.style.setProperty('--n', n);
    f.append(p);
  }
  if (type === 'lily') f.append(el('i', ''));
  return f;
}

function collectGame(type, total, field, counter, onPick, onWin) {
  let got = 0;
  for (let i = 0; i < total; i++) {
    const f = flower(type, i);
    f.setAttribute('aria-label', `${type} ${i + 1}`);
    if (type === 'lily') {
      f.append(el('i', 'leaf'));
      f.style.translate = `${rand(-10, 10)}px ${rand(-8, 14)}px`;
      if (i === 9) f.style.gridColumn = '2';
    }
    f.onclick = () => {
      if (f.classList.contains('open')) return;
      f.classList.add('open');
      got++;
      $(counter).textContent = `${got}/${total}`;
      burstAt(f);
      onPick(got);
      if (got === total) setTimeout(onWin, 900);
    };
    $(field).append(f);
  }
}
const show = id => {
  $(id).classList.remove('hidden');
  $(id).scrollIntoView({ behavior: 'smooth', block: 'center' });
};

const notes = ['One lily for Darla 🤍', 'Ooh, you found another!', 'Pretty, just like your smile 🌸', 'Look at it bloom ✨',
  'Halfway there! 🦋', 'You have great flower eyes 👀', 'The garden is waking up 🌿', 'So close, Darlaaa!', 'Just one more 🥹', 'You found them all! 💐'];
collectGame('lily', 10, '#garden', '#lilyCount', n => $('#lilyMsg').textContent = notes[n - 1], () => show('#lilyDone'));

/* pizza */
const TOPPINGS = { cheese: '🧀', tomato: '🍅', mushroom: '🍄', olive: '🫒', pepperoni: '🍕' };
const used = new Set();
let baked = false;

function addTopping(kind, x, y) {
  if (baked) return;
  const b = el('b', kind);
  if (kind === 'pepperoni') b.textContent = '🔴';
  else if (kind !== 'cheese') b.textContent = TOPPINGS[kind];
  b.style.left = x + '%';
  b.style.top = y + '%';
  $('#tops').append(b);
  used.add(kind);
  updatePizza();
}
function updatePizza() {
  $('#pizzaCount').textContent = `${used.size}/5 toppings`;
  $('#bake').disabled = used.size < 3 || baked;
  $('#pizzaMsg').textContent = used.size === 5 ? 'The full masterpiece 🤌' : used.size >= 3 ? 'Looking yummy! Add more or bake it.' : 'Add at least 3 kinds, chef.';
}
function sprinkle(kind) {
  for (let i = 0; i < 5; i++) {
    const a = rand(0, 6.28), r = Math.sqrt(Math.random()) * 28;
    addTopping(kind, 50 + r * Math.cos(a), 50 + r * Math.sin(a));
  }
}

Object.keys(TOPPINGS).forEach(kind => {
  const icon = kind === 'pepperoni' ? '🔴' : TOPPINGS[kind];
  const b = el('button', '', `${icon} ${kind}`);
  let start, ghost;
  const end = () => { ghost?.remove(); ghost = start = null; };
  b.onpointerdown = e => {
    end();
    start = [e.clientX, e.clientY];
    b.setPointerCapture(e.pointerId);
  };
  b.onpointermove = e => {
    if (!start || (!ghost && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 10)) return;
    if (!ghost) document.body.append(ghost = el('b', 'ghost', icon));
    ghost.style.left = e.clientX + 'px';
    ghost.style.top = e.clientY + 'px';
  };
  b.onpointerup = e => {
    if (!start) return;
    if (ghost) {
      const r = $('#pie').getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
      if (Math.hypot(x - 50, y - 50) < 45) addTopping(kind, x, y);
    } else sprinkle(kind);
    end();
  };
  b.onpointercancel = end;
  b.onclick = e => { if (e.detail === 0) sprinkle(kind); }; // keyboard
  $('#tray').append(b);
});

$('#clear').onclick = () => {
  if (baked) return;
  $('#tops').textContent = '';
  used.clear();
  updatePizza();
};
$('#bake').onclick = () => {
  baked = true;
  $('#bake').disabled = true;
  $('#clear').classList.add('hidden');
  $('#pie').classList.add('baked');
  burstAt($('#pie'), ['✨', '⭐', '🍕'], 18);
  setTimeout(() => show('#pizzaDone'), 1000);
};

/* roses and gift */
collectGame('rose', 12, '#roses', '#roseCount', () => {}, () => {
  $('#roses').classList.add('hidden');
  show('#giftWrap');
});

let opened = false, timer;
$('#gift').onclick = () => {
  if (opened) return;
  opened = true;
  $('#gift').classList.add('open');
  burstAt($('#gift'), ['✨', '💖', '🌹'], 24);
  setTimeout(() => { go('letter'); type(); }, 1500);
};

/* letter */
function type() {
  const chars = Array.from(LETTER);
  let i = 0;
  (function tick() {
    $('#typed').textContent = chars.slice(0, ++i).join('');
    if (i < chars.length) timer = setTimeout(tick, /[.\n]/.test(chars[i - 1]) ? 250 : 35);
    else finish();
  })();
}
function finish() {
  clearTimeout(timer);
  $('#typed').textContent = LETTER;
  $('#skip').classList.add('hidden');
  if (!$('#finale').classList.contains('hidden')) return;
  setTimeout(() => {
    $('#finale').classList.remove('hidden');
    for (let i = 0; i < 6; i++) {
      const f = flower(i % 2 ? 'lily' : 'rose', i, 'div');
      $('#bouquet').append(f);
      setTimeout(() => f.classList.add('open'), 300 + i * 200);
    }
    burst(innerWidth / 2, innerHeight / 3, ['🎊', '🎉', '💖', '🌸', '🦋'], 40);
  }, 1200);
}
$('#card').onclick = () => { if ($('#finale').classList.contains('hidden')) finish(); };

/* restart */
let armed;
$('#restart').onclick = e => {
  if (armed) return location.reload();
  armed = true;
  e.target.textContent = 'Tap again to restart';
  setTimeout(() => { armed = false; e.target.textContent = '↺ Restart'; }, 2500);
};
$('#again').onclick = () => location.reload();

sky('intro');
