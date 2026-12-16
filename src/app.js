const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.round(n).toLocaleString("de-DE") + " €";
function randn() {
  let u = 0, v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function simulate(init, save, mu, sig, yrs, runs = 400) {
  const paths = Array.from({ length: yrs + 1 }, () => []);
  const contrib = [];
  for (let y = 0; y <= yrs; y++) contrib.push(init + save * 12 * y);
  for (let r = 0; r < runs; r++) {
    let w = init; paths[0].push(w);
    for (let y = 1; y <= yrs; y++) {
      w = Math.max(0, (w + save * 12) * Math.exp((mu - 0.5 * sig * sig) + sig * randn()));
      paths[y].push(w);
    }
  }
  const pct = (arr, q) => arr.slice().sort((a, b) => a - b)[Math.floor(q * (arr.length - 1))];
  return { contrib, p10: paths.map(a => pct(a, 0.1)), p50: paths.map(a => pct(a, 0.5)), p90: paths.map(a => pct(a, 0.9)) };
}
function drawChart(res) {
  const c = $("chart"), ctx = c.getContext("2d"), W = c.width, H = c.height, pad = 34;
  ctx.clearRect(0, 0, W, H);
  const yrs = res.p50.length - 1, maxV = Math.max(...res.p90, 1);
  const x = (i) => pad + (i / yrs) * (W - pad * 1.5);
  const y = (v) => H - pad - (v / maxV) * (H - pad * 1.6);
  ctx.strokeStyle = "rgba(148,163,184,0.14)"; ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const gy = pad * 0.6 + (g / 4) * (H - pad * 1.6);
    ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(W - pad * 0.5, gy); ctx.stroke();
  }
  ctx.fillStyle = "rgba(56,189,248,0.12)"; ctx.beginPath();
  res.p90.forEach((v, i) => i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v)));
  for (let i = yrs; i >= 0; i--) ctx.lineTo(x(i), y(res.p10[i]));
  ctx.closePath(); ctx.fill();
  const line = (arr, col, dash = []) => {
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.setLineDash(dash); ctx.beginPath();
    arr.forEach((v, i) => i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v)));
    ctx.stroke(); ctx.setLineDash([]);
  };
  line(res.contrib, "#94a3b8", [5, 5]); line(res.p10, "#f59e0b"); line(res.p50, "#38bdf8"); line(res.p90, "#10b981");
  ctx.fillStyle = "#94a3b8"; ctx.font = "11px system-ui";
  ctx.fillText("0y", pad, H - 10); ctx.fillText(yrs + "y", W - pad - 12, H - 10);
  ctx.fillText(Math.round(maxV / 1000) + "k €", 6, pad * 0.8);
}
function update() {
  const init = +$("sInit").value, save = +$("sSave").value, ret = +$("sRet").value / 100, vol = +$("sVol").value / 100, yrs = +$("sYrs").value;
  $("vInit").textContent = fmt(init); $("vSave").textContent = fmt(save);
  $("vRet").textContent = (ret * 100).toFixed(1) + " %"; $("vVol").textContent = (vol * 100).toFixed(1) + " %"; $("vYrs").textContent = yrs + " yrs";
  const res = simulate(init, save, ret, vol, yrs);
  $("mP10").textContent = fmt(res.p10[yrs]); $("mP50").textContent = fmt(res.p50[yrs]); $("mP90").textContent = fmt(res.p90[yrs]);
  drawChart(res);
}
["sInit", "sSave", "sRet", "sVol", "sYrs"].forEach(id => $(id).addEventListener("input", update));
update();
