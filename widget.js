// Shows "var / yok" per store for the product on the page. Data comes from stock.js (see build.js).
// On the product page: <div id="ludoyo-stok"></div> <script src=".../widget.js" data-src=".../stock.js"></script>
// stock.js is loaded as a script, not fetched, so it can live on any host without CORS setup.
(function () {
  var DATA = (document.currentScript && document.currentScript.dataset.src) || 'stock.js';

  // The product code (Qukasoft "Ürün Kodu" = Sentez UD_ItemNo) is the sku in the page's JSON-LD.
  function pageCode() {
    var tags = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < tags.length; i++) {
      try {
        var j = JSON.parse(tags[i].textContent), list = [].concat(j['@graph'] || j);
        for (var k = 0; k < list.length; k++) if (list[k] && list[k].sku) return String(list[k].sku).trim();
      } catch (e) { /* not ours */ }
    }
  }

  var MAX_AGE = 24 * 3600 * 1000; // builds run every 6 h; older data means the PC is off, so show nothing rather than a wrong "Var"

  function show(el, code) {
    var d = window.LUDOYO_STOCK, f = d && Date.now() - Date.parse(d.t) < MAX_AGE && d.p[code];
    el.hidden = !f;           // unknown product or stale data: show nothing rather than four "yok"
    el.textContent = '';
    if (!f) return;
    var title = document.createElement('div');
    title.className = 'ludoyo-stok-baslik';
    title.textContent = 'Mağaza stok durumu';
    el.appendChild(title);
    d.stores.forEach(function (name, i) {
      var row = document.createElement('div'), ok = f[i] === '1';
      row.className = 'ludoyo-stok-satir ' + (ok ? 'var' : 'yok');
      row.textContent = name + ': ' + (ok ? 'Var' : 'Yok');
      el.appendChild(row);
    });
  }

  window.ludoyoStock = function (el, code) {
    if (window.LUDOYO_STOCK) return show(el, code);
    var s = document.createElement('script');
    s.src = DATA;
    s.onload = function () { show(el, code); };
    document.head.appendChild(s);
  };

  // Minimal look, so the install is one snippet. The theme's CSS can override these classes.
  var css = document.createElement('style');
  css.textContent =
    '#ludoyo-stok{margin:12px 0;font-size:14px;line-height:1.9}' +
    '.ludoyo-stok-baslik{font-weight:600;margin-bottom:2px}' +
    '.ludoyo-stok-satir:before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:8px;background:#bbb}' +
    '.ludoyo-stok-satir.var:before{background:#1a9c4b}' +
    '.ludoyo-stok-satir.yok{color:#888}';
  document.head.appendChild(css);

  var el = document.getElementById('ludoyo-stok'), code = pageCode();
  if (el && code) window.ludoyoStock(el, code);
})();
