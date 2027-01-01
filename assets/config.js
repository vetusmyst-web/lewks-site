/* Lewks.net 全站配置 —— 改这里就够了 */
window.LEWKS = {
  /* 全站唯一电话 */
  phone: "190-6446-1696",
  phoneRaw: "19064461696",

  /* 表单接收地址（东京 VPS + Cloudflare Tunnel）。留空 = 表单只提示打电话 */
  formEndpoint: "https://api.lewks.net/lead",

  /* AI 在线客服接口（同一台 VPS，DeepSeek 代理）。留空 = 不显示客服气泡 */
  chatEndpoint: "https://api.lewks.net/chat",

  /* 微信二维码图片，把图片放到 assets/ 后填路径，例：assets/wechat-qr.png */
  wechatQR: "/assets/wechat-qr.png?v=1",

  /* 微信号（没有二维码时显示文字） */
  wechatId: "",

  /* 百度统计代码 ID（可选），例：abcdef1234567890 */
  baiduTongji: ""
};
