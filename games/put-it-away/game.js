/* Put It Away: a one-minute daily game from Just a Minute.
   Everyone gets the same round on the same day. Shabbos and Yom Tov never break a streak. */
(function () {
  'use strict';
  var SECONDS = 60, CHUNK = 7, URL_ = 'https://justamin.com/games/put-it-away/';

  /* place: [id, emoji, label, [[emoji, item], ...]] */
  var ROOMS = {
    kitchen: ['Kitchen', [
      ['fridge', '🧊', 'Fridge', [['🥛', 'milk'], ['🧀', 'cheese'], ['🍇', 'grapes'], ['🥒', 'cucumber'], ['🍓', 'strawberries']]],
      ['pantry', '🥫', 'Pantry', [['🍝', 'pasta'], ['🥣', 'cereal'], ['🍪', 'cookies'], ['🍚', 'rice'], ['🥨', 'pretzels']]],
      ['laundry', '🧺', 'Laundry', [['🧦', 'sock'], ['👕', 'T-shirt'], ['👖', 'jeans'], ['👗', 'dress']]],
      ['toys', '🧸', 'Toy bin', [['🧩', 'puzzle piece'], ['🧱', 'blocks'], ['⚽', 'ball'], ['🪀', 'yo-yo'], ['🚗', 'toy car']]]]],
    door: ['Front door', [
      ['backpack', '🎒', 'Backpack', [['📚', 'library book'], ['📝', 'permission slip'], ['✏️', 'pencil'], ['🥪', 'lunch']]],
      ['diaperbag', '👜', 'Diaper bag', [['🍼', 'bottle'], ['🧻', 'wipes'], ['🧷', 'diaper pins'], ['🐰', 'lovey']]],
      ['shoes', '👟', 'Shoe rack', [['👟', 'sneaker'], ['🥾', 'boot'], ['👞', 'Shabbos shoe'], ['🩴', 'flip-flop']]],
      ['hooks', '🧥', 'Coat hooks', [['🧥', 'coat'], ['🧣', 'scarf'], ['☂️', 'umbrella'], ['🔑', 'keys']]]]],
    upstairs: ['Upstairs', [
      ['meds', '🩹', 'Medicine cabinet', [['💊', 'vitamins'], ['🌡️', 'thermometer'], ['🩹', 'Band-Aids']]],
      ['tub', '🛁', 'Bathtub', [['🦆', 'rubber duck'], ['🧼', 'soap'], ['🐳', 'bath whale'], ['🧴', 'shampoo']]],
      ['shelf', '📖', 'Bookshelf', [['📕', 'cookbook'], ['📗', 'storybook'], ['📔', 'photo album'], ['📘', 'Tehillim']]],
      ['junk', '🗃️', 'Junk drawer', [['🔋', 'batteries'], ['📎', 'paper clip'], ['🔦', 'flashlight'], ['🧲', 'magnet'], ['🖊️', 'random pen']]]]],
    playroom: ['Playroom', [
      ['art', '🎨', 'Art box', [['🖍️', 'crayons'], ['🖌️', 'paintbrush'], ['✂️', 'kid scissors'], ['🧶', 'yarn']]],
      ['dress', '👑', 'Dress-up box', [['👑', 'crown'], ['🎩', 'top hat'], ['🕶️', 'sunglasses'], ['🪄', 'wand']]],
      ['books', '📚', 'Book basket', [['📕', 'board book'], ['📙', 'picture book'], ['📗', 'bedtime story']]],
      ['garage', '🚚', 'Toy garage', [['🚌', 'school bus'], ['🚂', 'train'], ['🚜', 'tractor'], ['🚒', 'fire truck'], ['🚲', 'mini bike']]]]],
    supper: ['After supper', [
      ['sink', '🚰', 'Sink', [['🍽️', 'plates'], ['🥄', 'spoon'], ['🍴', 'forks'], ['🍳', 'frying pan']]],
      ['garbage', '🗑️', 'Garbage', [['🍌', 'banana peel'], ['🥚', 'eggshells'], ['🧻', 'used napkin'], ['🌽', 'corn cob']]],
      ['freezer', '❄️', 'Freezer', [['🍧', 'ices'], ['🫛', 'frozen peas'], ['🧊', 'ice tray']]],
      ['recycle', '♻️', 'Recycling', [['📦', 'empty box'], ['📰', 'newspaper'], ['🥫', 'empty can'], ['🥤', 'soda can']]]]],
    erev: ['Erev Shabbos', [
      ['table', '🕯️', 'Shabbos table', [['🍷', 'kiddush cup'], ['🍞', 'challah'], ['🧂', 'salt'], ['💐', 'flowers']]],
      ['oven', '♨️', 'Oven', [['🍗', 'chicken'], ['🥧', 'potato kugel'], ['🍠', 'sweet potatoes']]],
      ['fridge', '🧊', 'Fridge', [['🥗', 'salad'], ['🍉', 'fruit platter'], ['🥒', 'pickles']]],
      ['hamper', '🧺', 'Hamper', [['🧦', 'weekday sock'], ['👕', 'play shirt'], ['👖', 'muddy jeans']]]]],
    snow: ['Snow day', [
      ['hooks', '🧥', 'Coat hooks', [['🧥', 'coat'], ['🧣', 'scarf'], ['🎒', 'backpack']]],
      ['bin', '🧤', 'Mitten bin', [['🧤', 'one mitten'], ['🧢', 'hat'], ['🧦', 'glove liners']]],
      ['tray', '👢', 'Boot tray', [['🥾', 'snow boots'], ['👢', 'rain boots'], ['👟', 'soggy sneakers']]],
      ['stove', '🍲', 'Stove', [['🍲', 'soup pot'], ['🫖', 'kettle'], ['🥘', 'stew']]]]],
    purim: ['Mishloach manos', [
      ['basket', '🎁', 'Basket', [['🍪', 'hamantaschen'], ['🍊', 'clementine'], ['🧃', 'grape juice'], ['🍬', 'candy']]],
      ['costume', '🎭', 'Costume box', [['👑', 'crown'], ['🎩', 'top hat'], ['🦁', 'lion mask'], ['🪄', 'wand']]],
      ['car', '🚗', 'Car', [['📝', 'delivery list'], ['🔑', 'keys'], ['🗺️', 'map']]],
      ['recycle', '♻️', 'Recycling', [['📦', 'empty box'], ['🎀', 'ribbon scraps'], ['🧻', 'tissue paper']]]]],
    pesach: ['Pesach prep', [
      ['sold', '📦', 'Chometz closet', [['🍝', 'pasta'], ['🥣', 'cereal'], ['🥨', 'pretzels'], ['🍞', 'bread']]],
      ['pesach', '✨', 'Pesach closet', [['🍽️', 'Seder plate'], ['🍷', 'becher'], ['📖', 'Haggadah']]],
      ['fridge', '🧊', 'Fridge', [['🥚', 'eggs'], ['🥬', 'romaine'], ['🍎', 'apples']]],
      ['garbage', '🗑️', 'Garbage', [['🍪', 'cookie crumbs'], ['🧽', 'old sponge'], ['🧻', 'paper towels']]]]],
    sukkah: ['Sukkah', [
      ['walls', '🖼️', 'Sukkah walls', [['🖼️', 'poster'], ['🍇', 'plastic grapes'], ['🎏', 'streamers']]],
      ['table', '🍽️', 'Sukkah table', [['🍯', 'honey'], ['🍞', 'challah'], ['🍷', 'kiddush cup']]],
      ['minim', '🌿', 'Arba minim shelf', [['🍋', 'esrog'], ['🌴', 'lulav'], ['🌿', 'hadassim']]],
      ['tools', '🧰', 'Toolbox', [['🔨', 'hammer'], ['🪛', 'screwdriver'], ['🔩', 'bolts']]]]]
  };
  var EVERYDAY = ['kitchen', 'door', 'upstairs', 'playroom', 'supper'];

  var RANKS = [
    [15, 'Running on reheated coffee', '☕'],
    [28, 'Carpool captain', '🚗'],
    [40, 'Laundry legend', '🧺'],
    [52, 'Finder of the other shoe', '👟'],
    [1e9, 'Please sit down already', '🛋️']
  ];

  /* ---------- calendar ---------- */
  var hebFmt = null;
  try { hebFmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }); } catch (e) {}
  function heb(d) {
    if (!hebFmt) return ['', 0];
    var m = '', n = 0;
    hebFmt.formatToParts(d).forEach(function (p) { if (p.type === 'month') m = p.value; if (p.type === 'day') n = +p.value; });
    return [m, n];
  }
  var YT = { Tishri: [1, 2, 10, 15, 16, 22, 23], Nisan: [15, 16, 21, 22], Sivan: [6, 7] };
  function isRest(d) {
    if (d.getDay() === 6) return true;
    var h = heb(d);
    return !!(YT[h[0]] && YT[h[0]].indexOf(h[1]) > -1);
  }
  function season(d) {
    var h = heb(d), m = h[0], n = h[1], mo = d.getMonth();
    if ((m === 'Adar' || m === 'Adar II') && n <= 15) return 'purim';
    if (m === 'Nisan' && n < 15) return 'pesach';
    if (m === 'Tishri' && n > 10 && n < 22) return 'sukkah';
    if (d.getDay() === 5) return 'erev';
    if (mo === 11 || mo < 2) return 'snow';
    return null;
  }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fromKey(k) { var p = k.split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  /* the streak carries on if every day skipped was Shabbos or Yom Tov */
  function carries(lastKey, today) {
    var d = fromKey(lastKey), t = key(today), i;
    for (i = 0; i < 12; i++) {
      d.setDate(d.getDate() + 1);
      if (key(d) === t) return true;
      if (!isRest(d)) return false;
    }
    return false;
  }
  function nice(d) { return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); }

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  var mem = {};
  var store = {
    get: function (k) { try { return localStorage.getItem('jam_pia_' + k); } catch (e) { return mem[k] || null; } },
    set: function (k, v) { mem[k] = String(v); try { localStorage.setItem('jam_pia_' + k, v); } catch (e) {} }
  };
  function rngFrom(s) {
    var h = 2166136261, i;
    for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h = (h + 0x6D2B79F5) | 0;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, r) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  function build(seed, today) {
    var r = rngFrom(seed), s = season(today), order = shuffle(EVERYDAY, r), seq = [], c, lastWord = '';
    if (s) order.unshift(s);
    order = order.slice(0, 4);
    for (c = 0; c < 20; c++) {
      var id = order[c % order.length], items = [];
      ROOMS[id][1].forEach(function (p) { p[3].forEach(function (it) { items.push({ e: it[0], w: it[1], to: p[0], room: id }); }); });
      items = shuffle(items, r).slice(0, CHUNK);
      if (items[0].w === lastWord) items.reverse();
      if (r() < 0.7) items.splice(2 + Math.floor(r() * 4), 0, { e: '☕', w: 'your coffee', to: 'COFFEE', room: id });
      lastWord = items[items.length - 1].w;
      seq = seq.concat(items);
    }
    return seq;
  }

  /* ---------- state ---------- */
  var S = null, last = null, beat = 0, today = noon(new Date());
  (function () {
    var m = /[?&]beat=(\d{1,3})\b/.exec(location.search);
    if (m) beat = Math.min(200, +m[1]);
  })();

  function show(id) {
    ['start', 'play', 'end', 'rest'].forEach(function (s) { $(s).hidden = s !== id; });
    document.body.className = 'on-' + id;
    window.scrollTo(0, 0);
  }

  function kept() { try { var r = JSON.parse(store.get('today')); return r && r.day === key(today) ? r : null; } catch (e) { return null; } }

  function home() {
    today = noon(new Date());
    var k = kept();
    if (isRest(today) && new Date().getHours() < 20) { $('rest-title').textContent = today.getDay() === 6 ? 'Good Shabbos' : 'Good Yom Tov'; show('rest'); return; }
    var s = season(today);
    $('today-room').textContent = s ? 'Today: ' + ROOMS[s][0] : nice(today);
    $('go').textContent = k ? 'Play again for fun' : 'Start my minute';
    $('mine').hidden = !k;
    if (k) $('mine').textContent = 'See today’s card (' + k.put + ')';
    $('dare').hidden = !beat;
    $('dare').textContent = 'Your friend put away ' + beat + '. Your turn.';
    show('start');
  }

  function start() {
    today = noon(new Date());
    var fun = !!kept() || isRest(today);
    S = { fun: fun, seq: build(fun ? 'fun' + Math.random() : 'jam' + key(today), today), i: -1, put: 0, hot: 0, oops: [], room: '', t0: performance.now(), lock: false, over: false };
    $('count').textContent = '0';
    $('clock').textContent = SECONDS;
    show('play');
    next();
    requestAnimationFrame(tick);
  }

  function next() {
    if (!S || S.over) return;
    var it = S.seq[++S.i % S.seq.length], fresh = it.room !== S.room;
    if (fresh) {
      S.room = it.room;
      $('room').textContent = ROOMS[it.room][0];
      var box = $('places');
      box.innerHTML = '';
      ROOMS[it.room][1].forEach(function (p) {
        var b = document.createElement('button');
        b.type = 'button';
        b.dataset.to = p[0];
        b.innerHTML = '<span aria-hidden="true">' + p[1] + '</span>' + p[2];
        b.addEventListener('click', function () { choose(p[0], b); });
        box.appendChild(b);
      });
    }
    var hot = it.to === 'COFFEE';
    $('emoji').textContent = it.e;
    $('word').textContent = it.w;
    $('item').className = 'item in' + (hot ? ' hot' : '');
    void $('item').offsetWidth;
    $('sip').hidden = !hot;
    $('places').classList.toggle('dim', hot);
    S.limit = hot ? 2800 : Math.max(2500, 4000 - S.i * 35) + (fresh ? 900 : 0);
    S.at = performance.now();
    S.lock = false;
  }

  function say(t, bad) { var n = $('note'); n.textContent = t; n.className = bad ? 'bad' : ''; clearTimeout(say.t); say.t = setTimeout(function () { n.textContent = ''; }, 800); }

  function choose(to, btn) {
    if (!S || S.over || S.lock) return;
    var it = S.seq[S.i % S.seq.length];
    if (to === it.to) {
      S.lock = true;
      if (to === 'COFFEE') { S.hot++; say('Ahh. Still hot.'); }
      else { S.put++; $('count').textContent = S.put; if (btn) flash(btn, 'yes'); }
      $('item').className = 'item out';
      setTimeout(next, 150);
      return;
    }
    S.oops.push([it.e, it.w === 'your coffee' ? 'coffee' : it.w, btn ? btn.textContent.replace(/^\S+?(?=[A-Z])/, '') : '']);
    if (btn) flash(btn, 'no');
    say(it.to === 'COFFEE' ? 'That one’s for you. Drink it.' : 'Not there', true);
    $('item').className = 'item'; void $('item').offsetWidth; $('item').className = 'item shake' + (it.to === 'COFFEE' ? ' hot' : '');
    if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) {}
  }
  function flash(b, c) { b.classList.add(c); setTimeout(function () { b.classList.remove(c); }, 220); }

  function tick() {
    if (!S || S.over) return;
    var t = performance.now(), left = Math.max(0, SECONDS - (t - S.t0) / 1000);
    $('clock').textContent = Math.ceil(left);
    $('bar').style.transform = 'scaleX(' + left / SECONDS + ')';
    $('play').classList.toggle('low', left <= 10);
    if (!left) return finish();
    if (!S.lock) {
      var f = Math.max(0, 1 - (t - S.at) / S.limit);
      $('fuse').style.transform = 'scaleX(' + f + ')';
      if (!f) { S.lock = true; say(S.seq[S.i % S.seq.length].to === 'COFFEE' ? 'It went cold' : 'On the floor for now', true); setTimeout(next, 260); }
    }
    requestAnimationFrame(tick);
  }

  /* ---------- the card ---------- */
  function storyFor(r) {
    var coffee = r.oops.filter(function (o) { return o[1] === 'coffee'; });
    var o = (coffee.length ? coffee : r.oops)[0];
    if (o) return [o[0], 'I put the ' + o[1] + (/rack|hooks|shelf|walls|table|stove|tray/i.test(o[2]) ? ' on' : ' in') + ' the ' + o[2].toLowerCase().replace('shabbos', 'Shabbos').replace('pesach', 'Pesach').replace('sukkah', 'Sukkah') + '.'];
    if (r.put >= 28) return ['✨', 'Everything went where it belongs. Screenshot it, it won’t last.'];
    if (r.hot) return ['☕', 'I drank ' + (r.hot === 1 ? 'a coffee' : r.hot + ' coffees') + ' while still hot.'];
    return ['🧦', 'I stood there holding a sock.'];
  }
  function rank(n) { for (var i = 0; i < RANKS.length; i++) if (n < RANKS[i][0]) return RANKS[i]; }

  function finish() {
    S.over = true;
    var r = { day: key(today), put: S.put, hot: S.hot, oops: S.oops.slice(0, 12), fun: S.fun };
    if (!S.fun) {
      var was = store.get('last'), st = +(store.get('streak') || 0);
      if (was !== r.day) {
        store.set('streak', was && carries(was, today) ? st + 1 : 1);
        store.set('last', r.day);
      }
      r.streak = +store.get('streak');
      store.set('today', JSON.stringify(r));
    }
    store.set('minutes', +(store.get('minutes') || 0) + 1);
    end(r);
  }

  function end(r) {
    last = r;
    var mins = +(store.get('minutes') || 1), st = r.fun ? 0 : r.streak || 0;
    $('beatline').hidden = !beat;
    if (beat) $('beatline').textContent = r.put > beat ? 'You beat your friend, ' + r.put + ' to ' + beat + '. Send it back.' : r.put === beat ? 'A tie at ' + beat + '. Rematch?' : 'Your friend still leads, ' + beat + ' to ' + r.put + '.';
    $('taken').textContent = 'You’ve taken ' + plural(mins, 'minute') + ' for yourself here.' + (st > 1 ? ' ' + st + ' days in a row (Shabbos and Yom Tov don’t count against you).' : '');
    var s = storyFor(r), k = rank(r.put);
    $('send').href = 'https://wa.me/?text=' + encodeURIComponent('Put It Away, ' + nice(today) + '\n' + s[0] + ' ' + s[1] + '\n🧺 ' + r.put + ' put away' + (r.hot ? '   ☕ ' + r.hot + ' hot' : '') + '\n\nYour turn, it takes one minute: ' + URL_ + '?beat=' + r.put);
    show('end');
    draw(r, s, k);
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 60px "League Spartan"'), document.fonts.load('400 40px "Glacial Indifference"')]).then(function () { draw(r, s, k); }).catch(function () {});
  }

  function wrap(c, text, max) {
    var out = [], line = '';
    text.split(' ').forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (c.measureText(t).width > max && line) { out.push(line); line = w; } else line = t;
    });
    out.push(line);
    return out;
  }

  /* the funny line is the star, the score stays small */
  function draw(r, s, k) {
    var cv = document.createElement('canvas'), c = cv.getContext('2d'), W = 1080, H = 1200;
    cv.width = W; cv.height = H;
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#E3D0D8'; c.beginPath(); c.arc(W / 2, 1720, 1000, 0, 7); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.font = '250px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.fillStyle = '#133C55';
    c.fillText(s[0], W / 2, 340);
    var size = 88, lines;
    do { c.font = '700 ' + size + 'px "League Spartan",sans-serif'; lines = wrap(c, s[1], 900); size -= 6; } while (lines.length > 4 && size > 48);
    var lh = (size + 6) * 1.04, y = 575 - (lines.length - 2) * lh / 2;
    lines.forEach(function (l, i) { c.fillText(l, W / 2, y + i * lh); });
    c.font = '400 44px "Glacial Indifference",sans-serif';
    c.fillStyle = '#5B4D5C';
    c.fillText('Today’s title: ' + k[1], W / 2, 850);
    c.font = '700 44px "Glacial Indifference",sans-serif';
    c.fillStyle = '#133C55';
    c.fillText(plural(r.put, 'thing') + ' put away' + (r.hot ? ', ' + plural(r.hot, 'hot coffee') : ''), W / 2, 920);
    var logo = $('logo');
    if (logo.complete && logo.naturalWidth) { var lw = 400; try { c.drawImage(logo, (W - lw) / 2, 1010, lw, lw * logo.naturalHeight / logo.naturalWidth); } catch (e) {} }
    c.font = '400 34px "Glacial Indifference",sans-serif';
    c.fillStyle = '#5B4D5C';
    c.fillText('justamin.com/games', W / 2, 1140);
    var img = $('card');
    img.alt = s[1] + ' ' + plural(r.put, 'thing') + ' put away. Today’s title: ' + k[1] + '.';
    try { img.src = cv.toDataURL('image/png'); } catch (e) { img.hidden = true; $('plain').hidden = false; $('plain').textContent = img.alt; }
  }

  /* ---------- wiring ---------- */
  $('go').addEventListener('click', start);
  $('again').addEventListener('click', start);
  $('mine').addEventListener('click', function () { var k = kept(); if (k) end(k); });
  $('sip').addEventListener('click', function () { choose('COFFEE'); });
  document.addEventListener('keydown', function (e) {
    if ($('play').hidden || !S) return;
    if (e.key === ' ' || e.key === 'c') { if (!$('sip').hidden) { e.preventDefault(); choose('COFFEE'); } return; }
    var b = $('places').children[+e.key - 1];
    if (b) b.click();
  });
  home();
})();
