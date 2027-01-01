/* Lewks 访问统计：每会话每页只报一次，只记路径/来源，不收集个人信息 */
(function () {
  try {
    var key = "lw_pv_" + location.pathname;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch (e) {}
  var payload = JSON.stringify({ p: location.pathname, r: document.referrer || "" });
  try {
    if (navigator.sendBeacon) {
      var blob = new Blob([payload], { type: "text/plain" });
      if (navigator.sendBeacon("https://api.lewks.net/hit", blob)) return;
    }
    fetch("https://api.lewks.net/hit", {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "text/plain" },
      body: payload,
      keepalive: true
    }).catch(function () {});
  } catch (e) {}
})();
