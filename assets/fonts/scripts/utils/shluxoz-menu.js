/* shluxoz mod - in-game Mods menu (press Tab). Uses the game's own built-in flags.
   Based on Web Dashers by the Web Dashers team. */
(function () {
  var css = "\
#sx-menu{position:fixed;top:0;right:0;height:100%;width:min(340px,92vw);z-index:99990;transform:translateX(105%);transition:transform .22s cubic-bezier(.2,.8,.2,1);background:linear-gradient(180deg,rgba(35,16,0,.94),rgba(12,6,0,.96));border-left:2px solid #ff7a00;box-shadow:-10px 0 40px rgba(255,122,0,.25);font-family:Arial,sans-serif;color:#ffd9a6;padding:18px 18px 12px;overflow:auto;box-sizing:border-box}\
#sx-menu.open{transform:none}\
#sx-menu h3{margin:0;color:#ff7a00;letter-spacing:3px;font-size:20px;text-transform:uppercase}\
#sx-menu .hint{font-size:11px;opacity:.6;margin:2px 0 14px}\
#sx-menu .sec{font-size:11px;letter-spacing:2px;color:#ff9a2e;margin:14px 0 6px;text-transform:uppercase;border-bottom:1px solid rgba(255,122,0,.3);padding-bottom:3px}\
#sx-menu .opt{display:flex;align-items:center;justify-content:space-between;padding:7px 8px;border-radius:8px;font-size:14px}\
#sx-menu .opt:hover{background:rgba(255,122,0,.12)}\
#sx-menu .sw{width:38px;height:20px;border-radius:12px;background:#3a2000;position:relative;transition:background .15s;flex:none}\
#sx-menu .sw:after{content:'';position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#ffd9a6;transition:transform .15s}\
#sx-menu .opt.on .sw{background:#ff7a00}\
#sx-menu .opt.on .sw:after{transform:translateX(18px);background:#fff}\
#sx-menu .speed{padding:8px}\
#sx-menu .speed div{display:flex;justify-content:space-between;font-size:14px;margin-bottom:4px}\
#sx-menu input[type=range]{width:100%;accent-color:#ff7a00}\
#sx-menu .btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}\
#sx-menu button{background:#ff7a00;color:#200f00;border:0;border-radius:8px;padding:9px 6px;font:700 12px Arial;cursor:inherit}\
#sx-menu button.alt{background:transparent;color:#ffb347;border:1px solid #ff7a00}\
#sx-menu .foot{font-size:10px;opacity:.5;margin-top:16px;text-align:center}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function scene() {
    var g = window.sxGame;
    return g && g.scene && g.scene.scenes.find(function (s) { return typeof s._saveSettings === "function" && s._player !== undefined; });
  }
  function save() { var s = scene(); if (s) s._saveSettings(); }

  var toggles = [
    ["Gameplay", [
      ["Noclip", "noClip"],
      ["Noclip accuracy", "noClipAccuracy"]
    ]],
    ["Hitboxes", [
      ["Show hitboxes", "showHitboxes", function (on) { var s = scene(); if (s && s._player && s._player._hitboxGraphics && !on) s._player._hitboxGraphics.clear(); }],
      ["Hitboxes on death", "hitboxesOnDeath"],
      ["Hitbox trail", "showHitboxTrail"]
    ]],
    ["Display", [
      ["Show percentage", "showPercentage"],
      ["Progress bar", "progressBar"],
      ["Show CPS", "showCPS"],
      ["Show FPS", "showFPS", function (on) { var s = scene(); if (s && s._fpsText) s._fpsText.visible = on; }]
    ]]
  ];

  var menu = document.createElement("div");
  menu.id = "sx-menu";
  var html = "<h3>shluxoz mods</h3><div class='hint'>Press TAB to open / close</div>";
  toggles.forEach(function (sec, si) {
    html += "<div class='sec'>" + sec[0] + "</div>";
    sec[1].forEach(function (t, ti) {
      html += "<div class='opt' data-s='" + si + "' data-t='" + ti + "'><span>" + t[0] + "</span><span class='sw'></span></div>";
    });
  });
  html += "<div class='sec'>Speed</div><div class='speed'><div><span>Game speed</span><b id='sx-spv'>1.00x</b></div><input id='sx-sp' type='range' min='0.25' max='3' step='0.05' value='1'></div>" +
    "<div class='sec'>Quick actions</div><div class='btns'>" +
    "<button data-a='restart'>Restart level</button><button data-a='practice'>Practice mode</button>" +
    "<button data-a='ui'>Toggle UI</button><button class='alt' data-a='speedreset'>Reset speed</button>" +
    "<button class='alt' data-a='dl' style='grid-column:1/3'>Open Asset Downloader</button></div>" +
    "<div class='foot'>Modded by shluxoz &middot; based on Web Dashers</div>";
  menu.innerHTML = html;

  function sync() {
    menu.querySelectorAll(".opt").forEach(function (o) {
      var t = toggles[o.dataset.s][1][o.dataset.t];
      o.classList.toggle("on", !!window[t[1]]);
    });
    var sp = window.speedHack || 1;
    menu.querySelector("#sx-sp").value = sp;
    menu.querySelector("#sx-spv").textContent = Number(sp).toFixed(2) + "x";
  }

  function key(code) {
    window.dispatchEvent(new KeyboardEvent("keydown", { code: code, key: code, bubbles: true }));
    window.dispatchEvent(new KeyboardEvent("keyup", { code: code, key: code, bubbles: true }));
  }
  function setOpen(v) {
    menu.classList.toggle("open", v);
    window._kbSuspended = v;
    if (v) sync();
    if (!v && document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function init() {
    document.body.appendChild(menu);
    menu.addEventListener("click", function (e) {
      var o = e.target.closest(".opt");
      if (o) {
        var t = toggles[o.dataset.s][1][o.dataset.t];
        window[t[1]] = !window[t[1]];
        if (t[2]) t[2](!!window[t[1]]);
        save(); sync(); return;
      }
      var b = e.target.closest("button");
      if (!b) return;
      var a = b.dataset.a;
      if (a === "speedreset") { window.speedHack = 1; save(); sync(); }
      else if (a === "dl") { setOpen(false); window.shluxozDownloader && window.shluxozDownloader.open(); }
      else { setOpen(false); key(a === "restart" ? "KeyR" : a === "practice" ? "KeyP" : "KeyU"); }
    });
    menu.querySelector("#sx-sp").addEventListener("input", function (e) {
      window.speedHack = parseFloat(e.target.value);
      menu.querySelector("#sx-spv").textContent = window.speedHack.toFixed(2) + "x";
      save();
    });
    // capture phase: Tab toggles the menu; while open, keys don't reach the game
    window.addEventListener("keydown", function (e) {
      if (e.code === "Tab") {
        e.preventDefault(); e.stopImmediatePropagation();
        if (!e.repeat) setOpen(!menu.classList.contains("open"));
        return;
      }
      if (menu.classList.contains("open")) {
        if (e.code === "Escape") setOpen(false);
        e.stopImmediatePropagation();
      }
    }, true);
    window.addEventListener("keyup", function (e) {
      if (menu.classList.contains("open") || e.code === "Tab") e.stopImmediatePropagation();
    }, true);
  }
  if (document.body) init(); else document.addEventListener("DOMContentLoaded", init);
})();
