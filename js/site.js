{
  const $ = s => document.querySelector(s);
  const menu = $('#menu'), view = $('#view'), toc = $('#toc'), col = $('#col'), q = $('#q');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');

  let DATA = { chuyenKhoa: [], baiViet: [], capNhat: '' };

  function tai(url) {
    return new Promise((ok, loi) => {
      const xhr = () => {
        try {
          const x = new XMLHttpRequest();
          x.open('GET', url, true);
          x.onload = () => (x.status >= 200 && x.status < 400 ? ok(x.responseText) : loi(new Error(x.status)));
          x.onerror = () => loi(new Error('xhr'));
          x.send();
        } catch (e) { loi(e); }
      };
      if (!window.fetch) return xhr();
      fetch(url).then(r => (r.ok ? r.text() : Promise.reject(new Error(r.status)))).then(ok, xhr);
    });
  }
  const cache = new Map();

  const bySpec = id => DATA.baiViet.filter(b => b.chuyenKhoa === id);
  const specOf = id => DATA.chuyenKhoa.find(c => c.id === id);
  const artOf  = id => DATA.baiViet.find(b => b.id === id);
  const tenKhoa = id => { const c = specOf(id); return c ? c.ten : ''; };
  const byId = (root, id) => { try { return root.querySelector('[id="' + String(id).replace(/"/g, '\\"') + '"]'); } catch (e) { return null; } };
  const goTo = el => { if (el) { if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  const hit = (b, t) => !t || norm([b.tieuDe, b.tomTat, b.tuKhoa, tenKhoa(b.chuyenKhoa)].join(' ')).includes(t);

  /* ---------- thanh bên ---------- */
  function drawMenu(term) {
    const t = norm(term || '').trim();
    const cur = location.hash.slice(1);
    menu.innerHTML = DATA.chuyenKhoa.map(c => {
      const bai = bySpec(c.id).filter(b => hit(b, t));
      const all = bySpec(c.id).length;
      if (t && !bai.length) return '';
      const open = bai.some(b => b.id === cur) || (t && bai.length);
      if (!all) return `<details class="spec trong"><summary>${esc(c.ten)}<span class="n">0</span></summary></details>`;
      return `<details class="spec"${open ? ' open' : ''}><summary>${esc(c.ten)}<span class="n">${all}</span></summary>
        <ul>${bai.map(b => `<li><a href="#${esc(b.id)}"${b.id === cur ? ' class="on" aria-current="page"' : ''}>${esc(b.tieuDe)}</a></li>`).join('')}</ul></details>`;
    }).join('') || '<p class="empty" style="font-size:14px">Không có bài nào khớp.</p>';
  }

  /* ---------- trang chủ ---------- */
  function drawHome(term) {
    const t = norm(term || '').trim();
    const bai = DATA.baiViet.filter(b => hit(b, t));
    const tong = DATA.baiViet.length;
    const soKhoa = new Set(DATA.baiViet.map(b => b.chuyenKhoa)).size;

    const card = b => `<a href="#${esc(b.id)}"><h3>${esc(b.tieuDe)}</h3><p>${esc(b.tomTat)}</p>
      <span class="tag ui">${esc(tenKhoa(b.chuyenKhoa))} · ${esc(b.ngay)}</span></a>`;

    const khoaCards = DATA.chuyenKhoa.filter(c => bySpec(c.id).length).map(c => {
      const bs = bySpec(c.id);
      return `<a href="#${esc(bs[0].id)}"><h3>${esc(c.ten)}</h3>
        <p>${bs.slice(0,3).map(b => esc(b.tieuDe)).join(' · ')}</p>
        <span class="tag ui">${bs.length} bài</span></a>`;
    }).join('');

    view.innerHTML = t
      ? `<section><p class="sec-h" style="margin-top:0">KẾT QUẢ TÌM “${esc(term)}”</p>
          ${bai.length ? `<div class="cards">${bai.map(card).join('')}</div>` : '<p class="empty">Không có bài nào khớp.</p>'}</section>`
      : `<section class="hero">
          <h1>Thư viện lâm sàng</h1>
          <p>Tra cứu theo chuyên khoa: dịch tễ, bệnh cảnh, chẩn đoán, phác đồ điều trị và phòng bệnh, kèm nguồn dẫn ở cuối mỗi bài.</p>
          <div class="stats ui">
            <div><b>${tong}</b><small>bài chuyên đề</small></div>
            <div><b>${soKhoa}/${DATA.chuyenKhoa.length}</b><small>chuyên khoa có nội dung</small></div>
            <div><b>${esc(DATA.capNhat)}</b><small>cập nhật gần nhất</small></div>
          </div>
        </section>
        <section><p class="sec-h">CẬP NHẬT GẦN ĐÂY</p><div class="cards">${bai.slice(0, 6).map(card).join('')}</div></section>
        <section><p class="sec-h">CHUYÊN KHOA</p><div class="cards">${khoaCards}</div></section>`;

    toc.hidden = true; col.classList.remove('has-toc');
    document.title = 'Y khoa · Covest';
  }

  /* ---------- bài viết ---------- */
  async function drawArticle(id) {
    const b = artOf(id);
    if (!b) return drawHome('');
    view.innerHTML = '<article><p class="empty">Đang tải bài…</p></article>';
    let html = cache.get(id);
    if (html == null) {
      try {
        html = await tai(`bai/${id}.html`);
        cache.set(id, html);
      } catch (e) {
        view.innerHTML = `<article><p class="empty">Không tải được nội dung bài. <a href="bai/${id}.html">Mở bài ở trang riêng</a>.</p></article>`;
        return;
      }
    }
    view.innerHTML = `<article>${html}</article>`;
    addMiniToc();
    document.title = `${b.tieuDe} · Y khoa Covest`;
    buildToc();
    window.scrollTo(0, 0);
  }

  function addMiniToc() {
    const art = view.querySelector('article');
    const hs = [...art.querySelectorAll('h2[id]')];
    const h1 = art.querySelector('h1'), meta = art.querySelector('.meta');
    if (hs.length < 3 || !h1) return;
    const d = document.createElement('details');
    d.className = 'toc-m';
    d.innerHTML = `<summary>Mục lục bài (${hs.length} mục)</summary><ol>${hs.map(h => `<li><a href="#${h.id}">${esc(h.textContent)}</a></li>`).join('')}</ol>`;
    (meta || h1).after(d);
    d.addEventListener('click', ev => {
      const a = ev.target.closest('a'); if (!a) return;
      ev.preventDefault(); d.open = false;
      goTo(byId(art, a.getAttribute('href').slice(1)));
    });
  }

  function buildToc() {
    const hs = [...view.querySelectorAll('article h2[id]')];
    if (hs.length < 3) { toc.hidden = true; col.classList.remove('has-toc'); return; }
    toc.innerHTML = `<p>TRONG BÀI</p><ol>${hs.map(h => `<li><a href="#${h.id}">${esc(h.textContent)}</a></li>`).join('')}</ol>`;
    toc.hidden = false; col.classList.add('has-toc');
    const links = [...toc.querySelectorAll('a')];
    if (window.__spy) window.__spy.disconnect();
    if (!('IntersectionObserver' in window)) return;
    window.__spy = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); });
    }, { rootMargin: '-80px 0px -70% 0px' });
    hs.forEach(h => window.__spy.observe(h));
    links.forEach(a => a.addEventListener('click', ev => {
      ev.preventDefault();
      goTo(byId(view, a.getAttribute('href').slice(1)));
    }));
  }

  /* ---------- điều hướng ---------- */
  function route() {
    const id = location.hash.replace(/^#/, '');
    if (id && !artOf(id)) {
      const el = byId(view, id);
      if (el) { el.scrollIntoView({ block: 'start' }); return; }
    }
    if (id && artOf(id)) drawArticle(id); else drawHome(q.value);
    drawMenu(q.value);
    if (innerWidth <= 1000) closeSide();
  }

  const side = $('#side'), btn = $('#menu-btn');
  const closeSide = () => { side.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    const open = side.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  $('#home-link').addEventListener('click', e => {
    e.preventDefault();
    if (location.hash) location.hash = ''; else route();
    history.replaceState(null, '', location.pathname);
    q.value = ''; route();
  });

  let timer;
  q.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      drawMenu(q.value);
      if (q.value.trim() || !location.hash) { history.replaceState(null, '', location.pathname); drawHome(q.value); }
    }, 90);
  });

  addEventListener('hashchange', route);

  const kho = document.getElementById('muc-luc');
  if (kho) {
    try { DATA = JSON.parse(kho.textContent); } catch (e) { DATA = { chuyenKhoa: [], baiViet: [], capNhat: '' }; }
    route();
  } else {
    tai('data/bai-viet.json').then(t => { DATA = JSON.parse(t); route(); },
      () => { view.innerHTML = '<article><p class="empty">Không tải được danh mục bài viết.</p></article>'; });
  }
}
