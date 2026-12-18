/* shluxoz mod - Asset Downloader.
   Downloads every game file into the browser's Cache Storage so the game loads fast and works offline.
   Based on Web Dashers by the Web Dashers team. */
(function () {
  var CACHE = "shluxoz-assets-v1";
  var css = "\
#sx-dl{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 30%,rgba(60,25,0,.92),rgba(6,3,0,.97));font-family:Arial,sans-serif;color:#ffd9a6}\
#sx-dl.open{display:flex;animation:sxfade .25s ease}\
@keyframes sxfade{from{opacity:0}to{opacity:1}}\
#sx-dl .card{width:min(560px,92vw);padding:26px 28px;border-radius:18px;background:rgba(25,12,0,.85);border:1px solid #ff7a00;box-shadow:0 0 60px rgba(255,122,0,.35),inset 0 0 40px rgba(255,122,0,.08);position:relative;overflow:hidden}\
#sx-dl .card:before{content:'';position:absolute;left:-60%;top:0;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,150,40,.12),transparent);animation:sxsweep 3.2s linear infinite}\
@keyframes sxsweep{to{left:130%}}\
#sx-dl h2{margin:0 0 2px;font-size:22px;letter-spacing:2px;color:#ff7a00;text-transform:uppercase}\
#sx-dl .sub{font-size:12px;opacity:.75;margin-bottom:18px}\
#sx-dl .ring{display:flex;gap:22px;align-items:center}\
#sx-dl svg{flex:none;filter:drop-shadow(0 0 10px rgba(255,122,0,.7))}\
#sx-dl .pct{font:800 30px Arial;fill:#fff}\
#sx-dl .stats{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;font-size:12px}\
#sx-dl .stats b{display:block;font-size:16px;color:#fff}\
#sx-dl .bar{height:10px;border-radius:6px;background:#2a1500;margin:18px 0 10px;overflow:hidden}\
#sx-dl .bar i{display:block;height:100%;width:0;background:repeating-linear-gradient(45deg,#ff7a00 0 12px,#ffa133 12px 24px);background-size:34px 34px;animation:sxstripe .8s linear infinite;transition:width .15s}\
@keyframes sxstripe{to{background-position:34px 0}}\
#sx-dl .log{height:92px;overflow:hidden;font:11px/1.5 Consolas,monospace;color:#ff9a2e;background:#120800;border-radius:8px;padding:8px 10px;white-space:nowrap;position:relative}\
#sx-dl .log div{overflow:hidden;text-overflow:ellipsis;opacity:.9}\
#sx-dl .log div:before{content:'> ';color:#ffd9a6}\
#sx-dl .row{display:flex;gap:10px;margin-top:16px;justify-content:flex-end}\
#sx-dl button{background:#ff7a00;color:#200f00;border:0;border-radius:8px;padding:9px 16px;font:700 13px Arial;cursor:inherit}\
#sx-dl button.alt{background:transparent;color:#ffb347;border:1px solid #ff7a00}\
#sx-dl button:disabled{opacity:.4}\
#sx-dl .note{font-size:11px;opacity:.6;margin-top:10px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var el = document.createElement("div");
  el.id = "sx-dl";
  el.innerHTML =
    "<div class='card'><h2>Asset Downloader</h2><div class='sub'>shluxoz mod &middot; caches the full game for offline play</div>" +
    "<div class='ring'><svg width='140' height='140' viewBox='0 0 140 140'>" +
    "<circle cx='70' cy='70' r='60' fill='none' stroke='#2a1500' stroke-width='10'/>" +
    "<circle id='sx-arc' cx='70' cy='70' r='60' fill='none' stroke='#ff7a00' stroke-width='10' stroke-linecap='round' stroke-dasharray='377' stroke-dashoffset='377' transform='rotate(-90 70 70)'/>" +
    "<text id='sx-pct' class='pct' x='70' y='80' text-anchor='middle'>0%</text></svg>" +
    "<div class='stats'><div>Files<b id='sx-files'>0 / 0</b></div><div>Downloaded<b id='sx-size'>0 MB</b></div>" +
    "<div>Speed<b id='sx-speed'>-</b></div><div>Time left<b id='sx-eta'>-</b></div></div></div>" +
    "<div class='bar'><i id='sx-bar'></i></div><div class='log' id='sx-log'></div>" +
    "<div class='row'><button class='alt' id='sx-clear'>Clear cache</button><button class='alt' id='sx-close'>Close</button><button id='sx-go'>Start download</button></div>" +
    "<div class='note' id='sx-note'>Files already downloaded are skipped, so you can stop and resume any time.</div></div>";
  document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(el); wire(); });
  if (document.body) { document.body.appendChild(el); wire(); }

  var $ = function (id) { return document.getElementById(id); };
  var running = false, stop = false, wired = false;

  function fmt(b) { return b > 1e9 ? (b / 1e9).toFixed(2) + " GB" : (b / 1e6).toFixed(1) + " MB"; }
  function fmtT(s) { if (!isFinite(s) || s < 0) return "-"; return s > 60 ? Math.floor(s / 60) + "m " + Math.round(s % 60) + "s" : Math.round(s) + "s"; }
  function log(t) { var l = $("sx-log"), d = document.createElement("div"); d.textContent = t; l.appendChild(d); while (l.children.length > 6) l.removeChild(l.firstChild); }
  function setPct(p) { $("sx-pct").textContent = Math.floor(p * 100) + "%"; $("sx-arc").style.strokeDashoffset = 377 * (1 - p); $("sx-bar").style.width = (p * 100) + "%"; }

  function wire() {
    if (wired || !$("sx-go")) return; wired = true;
    $("sx-close").onclick = function () { el.classList.remove("open"); };
    $("sx-go").onclick = function () { if (running) { stop = true; } else start(); };
    $("sx-clear").onclick = function () {
      if (running) return;
      caches.delete(CACHE).then(function () { log("cache cleared"); setPct(0); $("sx-files").textContent = "0 / 0"; $("sx-size").textContent = "0 MB"; });
    };
  }

  async function start() {
    if (!window.caches) { log("This browser does not support Cache Storage."); return; }
    running = true; stop = false; $("sx-go").textContent = "Pause"; $("sx-clear").disabled = true;
    try {
      if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
      log("reading manifest...");
      var man = await (await fetch("assets-manifest.json", { cache: "no-cache" })).json();
      var cache = await caches.open(CACHE);
      var files = man.files, totalBytes = files.reduce(function (a, f) { return a + f[1]; }, 0);
      var have = new Set((await cache.keys()).map(function (r) { return new URL(r.url).pathname; }));
      var base = location.pathname.replace(/[^/]*$/, "");
      var doneBytes = 0, doneFiles = 0, t0 = performance.now(), sessionBytes = 0;
      files.forEach(function (f) { if (have.has(base + f[0])) { doneBytes += f[1]; doneFiles++; } });
      var todo = files.filter(function (f) { return !have.has(base + f[0]); });
      var i = 0, failed = 0;
      function ui() {
        var el_ = (performance.now() - t0) / 1000, sp = sessionBytes / Math.max(el_, .1);
        setPct(totalBytes ? doneBytes / totalBytes : 1);
        $("sx-files").textContent = doneFiles + " / " + files.length;
        $("sx-size").textContent = fmt(doneBytes) + " / " + fmt(totalBytes);
        $("sx-speed").textContent = fmt(sp) + "/s";
        $("sx-eta").textContent = fmtT((totalBytes - doneBytes) / Math.max(sp, 1));
      }
      ui();
      log(todo.length + " files to download");
      async function worker() {
        while (!stop && i < todo.length) {
          var f = todo[i++];
          try {
            var res = await fetch(f[0], { cache: "no-cache" });
            if (!res.ok) throw new Error(res.status);
            await cache.put(base + f[0], res);
            doneBytes += f[1]; sessionBytes += f[1]; doneFiles++;
            if (doneFiles % 6 === 0) log(f[0].replace("assets/", ""));
          } catch (e) { failed++; log("failed: " + f[0]); }
          ui();
        }
      }
      var workers = []; for (var k = 0; k < 8; k++) workers.push(worker());
      await Promise.all(workers);
      ui();
      if (stop) log("paused - press Start to resume");
      else if (failed) log("done with " + failed + " failed files - press Start to retry");
      else { log("all assets downloaded. offline ready!"); setPct(1); }
    } catch (e) { log("error: " + e.message); }
    running = false; $("sx-go").textContent = "Start download"; $("sx-clear").disabled = false;
  }

  window.shluxozDownloader = { open: function () { wire(); el.classList.add("open"); }, close: function () { el.classList.remove("open"); } };
})();
