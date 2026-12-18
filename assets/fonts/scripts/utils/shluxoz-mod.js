/* Orange theme + credit badge for the shluxoz mod of Web Dashers.
   Web Dashers is made by the Web Dashers team: https://github.com/web-dashers/web-dashers.github.io */
(function () {
  var KEY = "shluxoz_orange_theme";
  var on = true;
  try { on = localStorage.getItem(KEY) !== "off"; } catch (e) {}

  function applyTheme() { document.body.classList.toggle("shluxoz-orange", on); }

  function build() {
    applyTheme();
    var badge = document.createElement("div");
    badge.id = "shluxoz-badge";
    badge.innerHTML =
      "<span>Modded by <b>shluxoz</b> &middot; Based on " +
      "<a href='https://github.com/web-dashers/web-dashers.github.io' target='_blank' rel='noopener'>Web Dashers</a> " +
      "by the Web Dashers team</span>";
    var btn = document.createElement("button");
    function label() { btn.textContent = on ? "Theme: Orange" : "Theme: Original"; }
    label();
    btn.onclick = function () {
      on = !on; applyTheme(); label();
      try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (e) {}
    };
    badge.appendChild(btn);
    var dl = document.createElement("button");
    dl.textContent = "Download assets";
    dl.onclick = function () { window.shluxozDownloader && window.shluxozDownloader.open(); };
    badge.appendChild(dl);
    var hint = document.createElement("span");
    hint.innerHTML = "<b>TAB</b> = mods";
    badge.appendChild(hint);
    document.body.appendChild(badge);

    // switch to the "hand" cursor whenever the game asks for a pointer
    var watch = function () {
      var c = document.querySelector("canvas");
      if (!c) return setTimeout(watch, 300);
      new MutationObserver(function () {
        var cur = c.style.cursor || "";
        if (/pointer|hand/.test(cur)) c.setAttribute("data-hand", "");
        else c.removeAttribute("data-hand");
      }).observe(c, { attributes: true, attributeFilter: ["style"] });
    };
    watch();
  }

  if (document.body) build();
  else document.addEventListener("DOMContentLoaded", build);
})();
