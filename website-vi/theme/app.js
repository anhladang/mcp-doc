(function () {
  var root = document.body.dataset.root, page = document.body.dataset.page, $ = function (id) { return document.getElementById(id); };

  // Nhớ chỗ đang đọc. Chỉ đọc tiếp khi mới vào site; bấm liên kết trong site, tải lại hay quay lại thì giữ cách chạy thường.
  function get(store, k) { try { return JSON.parse(window[store].getItem(k)); } catch (e) { return null; } }
  function put(store, k, v) { try { window[store].setItem(k, JSON.stringify(v)); } catch (e) {} }
  function exists(nodes, p) { return nodes.some(function (n) { return n[1] === p || exists(n[2] || [], p); }); }
  var HOME = 'index.html', read = get('localStorage', 'read') || {}, last = get('localStorage', 'last');
  var type = (performance.getEntriesByType('navigation')[0] || {}).type;
  var entering = type === 'navigate' && !location.hash && document.referrer.indexOf(location.origin + '/') !== 0;
  if (page === HOME && entering && last && last !== HOME && exists(window.NAV, last)) {
    put('sessionStorage', 'resume', last); location.replace(root + last); return;
  }
  var resume = entering || get('sessionStorage', 'resume') === page;
  put('sessionStorage', 'resume', null);

  // Mục lục bên trái
  function holds(n) { return n[1] === page || (n[2] || []).some(holds); }
  function list(nodes) {
    var ul = document.createElement('ul');
    nodes.forEach(function (n) {
      var li = document.createElement('li'), row = document.createElement('div'), a = document.createElement('a');
      row.className = 'row'; a.href = root + n[1]; a.textContent = n[0];
      if (read[n[1]] && n[1] !== HOME) { a.className = 'seen'; a.title = 'Đã mở'; }
      if (n[1] === page) a.setAttribute('aria-current', 'page');
      row.append(a); li.append(row);
      if (n[2]) {
        var b = document.createElement('button'), sub = list(n[2]), open = holds(n);
        b.type = 'button'; b.textContent = '▶'; b.setAttribute('aria-label', 'Mở hoặc đóng: ' + n[0]);
        b.setAttribute('aria-expanded', open); sub.hidden = !open;
        b.onclick = function () { sub.hidden = !sub.hidden; b.setAttribute('aria-expanded', !sub.hidden); };
        row.append(b); li.append(sub);
      }
      ul.append(li);
    });
    return ul;
  }
  var nav = $('nav'); nav.append(list(window.NAV));
  var cur = nav.querySelector('[aria-current]');
  if (cur) nav.scrollTop = cur.getBoundingClientRect().top - nav.getBoundingClientRect().top - 120;
  $('menu').onclick = function () { this.setAttribute('aria-expanded', nav.classList.toggle('open')); };

  // Sáng / tối
  function dark() { var t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
  $('theme').onclick = function () {
    var t = dark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
    draw();
  };

  // Lưu vị trí theo tiêu đề gần nhất, để vẫn đúng khi đổi cỡ màn hình hoặc sơ đồ vẽ xong làm trang dài ra
  var heads = [].slice.call(document.querySelectorAll('article :is(h1,h2,h3,h4)[id]')), pos = read[page], timer;
  function save() {
    clearTimeout(timer); timer = 0;
    var at = ['', Math.round(scrollY)];
    heads.forEach(function (h) {
      var top = h.getBoundingClientRect().top;
      if (h.getClientRects().length && top <= 80) at = [h.id, Math.round(-top)];
    });
    // Đọc lại trước khi ghi để không xóa tiến độ của tab khác
    read = get('localStorage', 'read') || {}; read[page] = at; put('localStorage', 'read', read);
    put('localStorage', 'last', page);
  }
  function restore() {
    if (!resume || !pos) return;
    var h = pos[0] && document.getElementById(pos[0]);
    if (pos[0] && !h) return;
    scrollTo(0, (h ? h.getBoundingClientRect().top + scrollY : 0) + pos[1]);
  }
  if (page !== HOME) {
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (e) { addEventListener(e, function () { resume = false; }, { passive: true }); });
    restore(); addEventListener('load', restore);
    put('localStorage', 'last', page); if (!pos) save();
    addEventListener('scroll', function () { if (!timer) timer = setTimeout(save, 400); }, { passive: true });
    addEventListener('pagehide', save);
  }

  // Sơ đồ
  var dia = [].slice.call(document.querySelectorAll('.mermaid')); dia.forEach(function (d) { d._src = d.textContent; });
  function draw() {
    if (!window.mermaid || !dia.length) return;
    mermaid.initialize({ startOnLoad: false, theme: dark() ? 'dark' : 'neutral' });
    dia.forEach(function (d) { d.removeAttribute('data-processed'); d.textContent = d._src; });
    mermaid.run({ nodes: dia }).then(restore).catch(function (e) { console.error('mermaid', e); });
  }
  draw();

  // Chép mã
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.copy'); if (!b) return;
    navigator.clipboard.writeText(b.closest('.code').querySelector('code').textContent).then(function () {
      b.textContent = 'Đã chép'; setTimeout(function () { b.textContent = 'Chép'; }, 1500);
    });
  });

  // Đánh dấu mục đang đọc
  var toc = {}; document.querySelectorAll('.toc a').forEach(function (a) { toc[decodeURIComponent(a.hash.slice(1))] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { for (var k in toc) toc[k].classList.toggle('on', k === e.target.id); } });
  }, { rootMargin: '-60px 0px -70% 0px' });
  document.querySelectorAll('h2[id],h3[id]').forEach(function (h) { if (toc[h.id]) io.observe(h); });

  // Tìm kiếm, không phân biệt dấu
  var q = $('q'), box = $('results'), data, on = -1;
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  function load() {
    if (load.done) return; load.done = true;
    var s = document.createElement('script'); s.src = root + 'assets/search.js' + document.currentScriptV;
    s.onload = function () { data = window.SEARCH.map(function (r) { return { r: r, t: norm(r[1]), h: norm(r[2]), x: norm(r[3]) }; }); find(); };
    document.head.append(s);
  }
  document.currentScriptV = (document.currentScript.src.match(/\?.*$/) || [''])[0];
  function find() {
    var words = norm(q.value).split(/\s+/).filter(Boolean); on = -1; box.textContent = '';
    if (!words.length) { box.hidden = true; return; }
    box.hidden = false;
    if (!data) { box.innerHTML = '<p>Đang tải...</p>'; return; }
    var phrase = words.join(' '), hits = [];
    data.forEach(function (d) {
      var s = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i], v = (d.h.includes(w) ? 6 : 0) + (d.t.includes(w) ? 3 : 0) + (d.x.includes(w) ? 1 : 0);
        if (!v) return; s += v;
      }
      if (d.h.includes(phrase)) s += 12; if (d.x.includes(phrase)) s += 4;
      hits.push([s, d]);
    });
    hits.sort(function (a, b) { return b[0] - a[0]; });
    if (!hits.length) { box.innerHTML = '<p>Không tìm thấy kết quả.</p>'; return; }
    hits.slice(0, 20).forEach(function (h) {
      var d = h[1], a = document.createElement('a'), b = document.createElement('b'), t = document.createElement('small'), x = document.createElement('small');
      var i = Math.max(0, d.x.indexOf(d.x.includes(phrase) ? phrase : words[0]) - 40);
      a.href = root + d.r[0]; b.textContent = d.r[2] || d.r[1]; t.textContent = d.r[1]; x.textContent = d.r[3].slice(i, i + 130);
      a.append(b); if (d.r[2] && d.r[2] !== d.r[1]) a.append(t); a.append(x); a.onclick = function () { box.hidden = true; }; box.append(a);
    });
  }
  q.onfocus = load; q.oninput = function () { load(); find(); };
  q.onkeydown = function (e) {
    var as = box.querySelectorAll('a');
    if (e.key === 'Escape') { box.hidden = true; return; }
    if (e.key === 'Enter' && as.length) { as[Math.max(on, 0)].click(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' || !as.length) return;
    e.preventDefault(); on = (on + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length;
    as.forEach(function (a, i) { a.classList.toggle('on', i === on); }); as[on].scrollIntoView({ block: 'nearest' });
  };
  document.addEventListener('click', function (e) { if (!e.target.closest('.search')) box.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === '/' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); q.focus(); } });
})();
