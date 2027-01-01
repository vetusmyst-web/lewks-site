/* Lewks.net 交互：导航、表单提交、二维码挂载 */
(function () {
  var CFG = window.LEWKS || {};

  /* ---------- 移动端导航 ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', nav.classList.contains('open') ? 'true' : 'false');
    });
  }

  /* ---------- 当前页高亮 ---------- */
  var path = location.pathname.replace(/index\.html$/, '');
  if (path === '') path = '/';
  document.querySelectorAll('.nav a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (!href) return;
    var p = href.replace(/index\.html$/, '');
    if (p === path || (p !== '/' && path.indexOf(p) === 0)) a.classList.add('active');
  });

  /* ---------- 二维码 / 微信号挂载 ---------- */
  document.querySelectorAll('[data-qr-slot]').forEach(function (slot) {
    if (CFG.wechatQR) {
      slot.innerHTML = '';
      var img = document.createElement('img');
      img.src = CFG.wechatQR;
      img.alt = '微信二维码';
      img.style.width = '100%';
      img.style.maxWidth = '200px';
      img.style.borderRadius = '10px';
      slot.style.border = 'none';
      slot.style.background = 'transparent';
      slot.appendChild(img);
      var cap = document.createElement('div');
      cap.textContent = '微信扫码添加';
      cap.style.fontSize = '13px';
      cap.style.color = '#7a8896';
      cap.style.marginTop = '8px';
      slot.appendChild(cap);
    } else if (CFG.wechatId) {
      slot.textContent = '微信：' + CFG.wechatId;
    } else {
      /* 没配二维码/微信号：隐藏占位框，别把“上传后在此显示”露给访客 */
      slot.style.display = 'none';
    }
  });

  /* ---------- 百度统计 ---------- */
  if (CFG.baiduTongji) {
    window._hmt = window._hmt || [];
    var hm = document.createElement('script');
    hm.src = 'https://hm.baidu.com/hm.js?' + CFG.baiduTongji;
    document.head.appendChild(hm);
  }

  /* ---------- 表单 ---------- */
  function collect(form) {
    var out = [];
    form.querySelectorAll('input[name], select[name], textarea[name]').forEach(function (el) {
      if (el.type === 'hidden' || el.classList.contains('hp')) return;
      var label = el.closest('.field');
      var name = label && label.querySelector('label') ? label.querySelector('label').childNodes[0].textContent.trim() : el.name;
      var val = el.value.trim();
      if (val) out.push(name + '：' + val);
    });
    return out;
  }

  document.querySelectorAll('form[data-lewks-form]').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var btn = form.querySelector('button[type="submit"]');

    function show(cls, html) {
      if (!status) return;
      status.className = 'form-status ' + cls;
      status.innerHTML = html;
      status.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = collect(form);
      var honeypot = form.querySelector('.hp');
      if (honeypot && honeypot.value) return;

      if (!lines.length) {
        show('err', '请至少填写姓名和联系电话。');
        return;
      }

      if (!CFG.formEndpoint) {
        show('err',
          '表单提交功能正在接通。请直接拨打 <a href="tel:' + (CFG.phoneRaw || '19064461696') + '"><strong>' + (CFG.phone || '190-6446-1696') + '</strong></a>，' +
          '或加微信把下面内容发给我们：<br><br><span class="muted" style="white-space:pre-line">' + lines.join('\n') + '</span>');
        return;
      }

      btn.disabled = true;
      btn.textContent = '提交中…';

      fetch(CFG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ _subject: '【Lewks 新需求】' + document.title, 内容: lines.join('\n'), 页面: location.href })
      }).then(function (r) {
        if (!r.ok) throw new Error('bad');
        form.reset();
        show('ok', '已收到你的需求，Lewks 会尽快联系你。急事请拨 <a href="tel:' + (CFG.phoneRaw || '19064461696') + '"><strong>' + (CFG.phone || '190-6446-1696') + '</strong></a>。');
      }).catch(function () {
        show('err', '提交失败，请稍后再试，或直接拨打 <a href="tel:' + (CFG.phoneRaw || '19064461696') + '"><strong>' + (CFG.phone || '190-6446-1696') + '</strong></a>。');
      }).then(function () {
        btn.disabled = false;
        btn.textContent = form.getAttribute('data-submit-text') || '提交';
      });
    });
  });
})();
