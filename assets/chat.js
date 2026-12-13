/* Lewks 在线客服 —— 悬浮气泡 + 聊天面板（原生 JS，无依赖） */
(function () {
  var C = window.LEWKS || {};
  var API = C.chatEndpoint || 'https://api.lewks.net/chat';
  var PHONE = C.phone || '190-6446-1696';
  var TEL = C.phoneRaw || '19064461696';
  var KEY = 'lewks_chat_v1';
  var MAX_SEND = 8;
  var MAX_CHARS = 300;
  if (!API) return;

  var WELCOME = '你好，我是 Lewks 的在线助理 👋\n保安、商业保洁、家政保洁都能问。说一下地点、面积或人数，我帮你判断怎么对接；也可以留个手机号，让 Lewks 直接联系你。';

  var hist = [];
  try {
    hist = JSON.parse(sessionStorage.getItem(KEY) || '[]');
  } catch (e) { hist = []; }
  if (!Array.isArray(hist)) hist = [];

  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-40))); } catch (e) {}
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(s) {
    return esc(s).replace(/(190-6446-1696|19064461696)/g, '<a href="tel:' + TEL + '">$1</a>');
  }
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ---------- 气泡 ---------- */
  var fab = h('button', 'lk-chat-fab');
  fab.type = 'button';
  fab.setAttribute('aria-label', '在线咨询');
  fab.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9.6 9.6 0 0 1-3.9-.8L3 21l1.6-4.4A8.4 8.4 0 0 1 3 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/></svg>' +
    '<span>在线咨询</span><i class="lk-dot"></i>';

  /* ---------- 面板 ---------- */
  var panel = h('div', 'lk-chat');
  panel.id = 'lkChat';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '在线客服');
  panel.innerHTML =
    '<div class="lk-head">' +
    '  <div class="lk-ava"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>' +
    '  <div class="lk-head-t"><b>Lewks 在线助理</b><span>通常 2 小时内回复 · 急事请直接来电</span></div>' +
    '  <button type="button" class="lk-close" aria-label="关闭">×</button>' +
    '</div>' +
    '<div class="lk-body"></div>' +
    '<div class="lk-foot">' +
    '  <div class="lk-inrow"><textarea class="lk-input" rows="1" maxlength="' + MAX_CHARS + '" placeholder="说说你的需求，例如：婺城区 100㎡ 精开荒"></textarea>' +
    '  <button type="button" class="lk-send" data-text="发送">发送</button></div>' +
    '  <div class="lk-hint">智能助理 · 人工请拨 <a href="tel:' + TEL + '">' + PHONE + '</a></div>' +
    '</div>';

  var body = panel.querySelector('.lk-body');
  var input = panel.querySelector('.lk-input');
  var sendBtn = panel.querySelector('.lk-send');
  var closeBtn = panel.querySelector('.lk-close');
  var busy = false;
  var typingEl = null;

  function scrollDown() {
    body.scrollTop = body.scrollHeight + 80;
  }

  function addMsg(role, text) {
    var m = h('div', 'lk-msg ' + role);
    m.innerHTML = fmt(text);
    body.appendChild(m);
    scrollDown();
    return m;
  }

  function showTyping(on) {
    if (on) {
      if (typingEl) return;
      typingEl = h('div', 'lk-msg bot');
      typingEl.innerHTML = '<span class="lk-typing"><i></i><i></i><i></i></span>';
      body.appendChild(typingEl);
      scrollDown();
    } else if (typingEl) {
      typingEl.remove();
      typingEl = null;
    }
  }

  var chipRow = null;
  function addChips() {
    if (chipRow) return;
    var items = ['保洁怎么报价', '保安怎么找', '服务区域在哪', '是正规公司吗'];
    chipRow = h('div', 'lk-chips');
    items.forEach(function (t) {
      var b = h('button', 'lk-chip', t);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (chipRow) { chipRow.remove(); chipRow = null; }
        send(t);
      });
      chipRow.appendChild(b);
    });
    body.appendChild(chipRow);
    scrollDown();
  }

  function autoGrow() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 96) + 'px';
  }

  function send(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    if (text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS);
    addMsg('user', text);
    hist.push({ role: 'user', content: text });
    save();
    input.value = '';
    autoGrow();
    busy = true;
    sendBtn.disabled = true;
    if (chipRow) { chipRow.remove(); chipRow = null; }
    showTyping(true);

    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ messages: hist.slice(-MAX_SEND), page: location.pathname })
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          return { status: r.status, j: j || {} };
        });
      })
      .then(function (res) {
        showTyping(false);
        var reply = res.j.reply || '抱歉，这边暂时没回应。急事请直接拨打 ' + PHONE + '。';
        addMsg('bot', reply);
        hist.push({ role: 'assistant', content: reply });
        save();
      })
      .catch(function () {
        showTyping(false);
        addMsg('sys', '网络不太好，请稍后再试，或直接拨打 ' + PHONE);
      })
      .then(function () {
        busy = false;
        sendBtn.disabled = false;
        if (panel.classList.contains('open')) input.focus();
      });
  }

  /* ---------- 状态与开合 ---------- */
  function open() {
    panel.classList.add('open');
    fab.style.display = 'none';
    var dot = fab.querySelector('.lk-dot');
    if (dot) dot.remove();
    if (!hist.length) {
      addMsg('bot', WELCOME);
      addChips();
    } else {
      hist.forEach(function (m) {
        addMsg(m.role === 'user' ? 'user' : 'bot', m.content);
      });
    }
    setTimeout(function () { scrollDown(); input.focus(); }, 120);
  }
  function close() {
    panel.classList.remove('open');
    fab.style.display = '';
  }

  fab.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  sendBtn.addEventListener('click', function () { send(input.value); });
  input.addEventListener('input', autoGrow);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      send(input.value);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('open')) close();
  });

  /* ---------- 挂载 ---------- */
  function mount() {
    document.body.appendChild(fab);
    document.body.appendChild(panel);
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
