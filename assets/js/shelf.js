/* Finds, tips and answers. Used by /recs/, /status/, /best-of/ and /wondering/. */
(function () {
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function load(name) { return fetch(ROOT + 'assets/data/' + name + '.json').then(function (r) { return r.json(); }); }
  var ROOT = document.currentScript.getAttribute('data-root') || '/';

  function tagged(url, tag) {
    if (!/^https:\/\/www\.amazon\.com\//.test(url)) return url;
    return url + (url.indexOf('?') > -1 ? '&' : '?') + 'tag=' + tag;
  }
  function row(f, tag) {
    var a = el('a', 'find');
    a.href = tagged(f[4], tag); a.target = '_blank'; a.rel = 'sponsored noopener';
    a.appendChild(el('span', 'pic', f[0])).setAttribute('aria-hidden', 'true');
    var d = a.appendChild(el('span'));
    d.appendChild(el('strong', '', f[1]));
    if (f[2]) d.appendChild(el('span', '', f[2] + ' '));
    var s = d.appendChild(el('small'));
    if (f[6]) s.appendChild(el('span', 'tt', 'Tried and true. '));
    s.appendChild(document.createTextNode(f[5] === 'status' ? 'From status' : 'From ' + f[5]));
    return a;
  }
  function tip(t) {
    var d = el('div', 'find');
    d.appendChild(el('span', 'pic', t[0])).setAttribute('aria-hidden', 'true');
    var b = d.appendChild(el('div'));
    b.appendChild(el('strong', '', t[1]));
    b.appendChild(el('span', '', t[2]));
    return d;
  }

  /* one searchable list: each entry is {cat, text, node} */
  function shelf(entries, cats, words) {
    var list = $('list'), search = $('search'), chips = $('chips'), count = $('count'), zero = $('zero'), on = 'All';
    function draw() {
      var terms = search.value.toLowerCase().split(/\s+/).filter(Boolean), n = 0;
      list.textContent = '';
      entries.forEach(function (e) {
        if (on !== 'All' && e.cat !== on) return;
        if (!terms.every(function (w) { return e.text.indexOf(w) > -1; })) return;
        list.appendChild(el('li')).appendChild(e.node); n++;
      });
      count.textContent = n + ' ' + (n === 1 ? words[0] : words[1]);
      zero.hidden = n > 0;
    }
    ['All'].concat(cats).forEach(function (c) {
      var b = chips.appendChild(el('button', 'chip', c));
      b.type = 'button';
      b.setAttribute('aria-pressed', c === on);
      b.addEventListener('click', function () {
        on = c;
        [].forEach.call(chips.children, function (x) { x.setAttribute('aria-pressed', x === b); });
        draw();
      });
    });
    search.addEventListener('input', draw);
    $('clear').addEventListener('click', function () { search.value = ''; chips.firstChild.click(); search.focus(); });
    draw();
  }
  function asFinds(d, only) {
    return d.items.filter(function (f) { return !only || f[5] === only; }).map(function (f) {
      return { cat: f[3], text: (f[1] + ' ' + f[2] + ' ' + f[3] + ' ' + f[5]).toLowerCase(), node: row(f, d.tag) };
    });
  }
  function oops() { $('zero').hidden = false; $('zero').firstChild.textContent = 'This list didn’t load. Refresh the page, or email hi@justamin.com and we’ll send you the link you need. '; }

  var page = document.body.getAttribute('data-page');
  if (page === 'recs') load('finds').then(function (d) { shelf(asFinds(d), d.categories, ['find', 'finds']); }).catch(oops);
  if (page === 'status') load('finds').then(function (d) {
    var e = asFinds(d, 'status'), have = d.categories.filter(function (c) { return e.some(function (x) { return x.cat === c; }); });
    shelf(e, have, ['find', 'finds']);
  }).catch(oops);
  if (page === 'best-of') load('tips').then(function (d) {
    shelf(d.map(function (t) { return { cat: t[3], text: (t[1] + ' ' + t[2]).toLowerCase(), node: tip(t) }; }), ['Kitchen', 'Home', 'Kids'], ['tip', 'tips']);
  }).catch(oops);

  if (page === 'wondering' || page === 'status') load('answers').then(function (qs) {
    var box = $('answers'), more = $('more'), tabs = $('qs'), cur = qs[0], open = false;
    function draw() {
      var short = page === 'status' ? 3 : 9;
      box.textContent = '';
      cur.a.slice(0, open ? 999 : short).forEach(function (a, i) {
        var li = box.appendChild(el('li', i ? '' : 'top', a[0]));
        if (a[1]) li.appendChild(el('small', '', a[1] + (a[1] === 1 ? ' mom said me too' : ' moms said me too')));
      });
      if (more) more.hidden = open || cur.a.length <= short;
    }
    if (tabs) qs.forEach(function (q) {
      var b = tabs.appendChild(el('button', '', q.q));
      b.type = 'button';
      b.setAttribute('aria-pressed', q === cur);
      b.addEventListener('click', function () {
        cur = q; open = false;
        [].forEach.call(tabs.children, function (x) { x.setAttribute('aria-pressed', x === b); });
        draw();
      });
    });
    if (more) more.addEventListener('click', function () { open = true; draw(); });
    draw();
  }).catch(function () {});
})();
