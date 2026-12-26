/* Five small things: e-mail address, moving pictures, copy button for BibTeX, larger drawings and figures, no saving.
   Every page also works when this file does not load. */
(function () {
  "use strict";

  /* 1. The e-mail address is put together here, so that it is not written in the pages.
        To change it, change the two parts below. */
  var user = ["suo", "jiaqi", "0710"].join("");
  var host = ["gmail", "com"].join(".");
  var address = user + String.fromCharCode(64) + host;

  document.querySelectorAll("button.mail").forEach(function (b) {
    b.hidden = false;
    b.addEventListener("click", function () {
      var a = document.createElement("a");
      a.href = "mail" + "to:" + address;
      a.textContent = address;
      b.replaceWith(a);
      a.focus();
    });
  });

  /* 2. A film starts when it is on the screen and stops when it is not.
        With "reduced motion" switched on in the system, it waits for a click. */
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var films = Array.prototype.slice.call(document.querySelectorAll(".film video"));

  films.forEach(function (v) {
    v.removeAttribute("controls");
    v.muted = true;
    v.wanted = !calm;
    var b = document.createElement("button");
    b.type = "button";
    var name = v.getAttribute("data-name") || "film";
    function show() {
      b.textContent = v.wanted ? "Pause" : "Play";
      b.setAttribute("aria-label", (v.wanted ? "Pause: " : "Play: ") + name);
    }
    b.addEventListener("click", function () {
      v.wanted = !v.wanted;
      if (v.wanted) { start(v); } else { v.pause(); }
      show();
    });
    v.parentNode.appendChild(b);
    show();
  });

  function start(v) {
    var p = v.play();
    if (p && p.catch) { p.catch(function () { /* the poster picture stays */ }); }
  }

  if ("IntersectionObserver" in window) {
    var eye = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (e.isIntersecting && e.target.wanted) { start(e.target); } else { e.target.pause(); }
      });
    }, { rootMargin: "80px 0px", threshold: 0.05 });
    films.forEach(function (v) { eye.observe(v); });
  } else {
    films.forEach(function (v) { if (v.wanted) { start(v); } });
  }

  /* 3. Copy button inside every BibTeX box */
  document.querySelectorAll(".bib").forEach(function (box) {
    var b = document.createElement("button"), text = box.querySelector("pre");
    b.type = "button";
    b.textContent = "Copy";
    b.addEventListener("click", function () {
      function done(ok) {
        b.textContent = ok ? "Copied" : "Selected";
        window.setTimeout(function () { b.textContent = "Copy"; }, 1800);
      }
      function mark() {
        var r = document.createRange(), s = window.getSelection();
        r.selectNodeContents(text); s.removeAllRanges(); s.addRange(r); done(false);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text.textContent).then(function () { done(true); }, mark);
      } else { mark(); }
    });
    box.appendChild(b);
  });

  /* 4. A drawing of the portfolio or a figure of a paper opens larger on the same page, not as a file.
        A figure fits on the screen, a drawing may be larger than the screen. */
  var drawings = document.querySelectorAll(".zoom");
  if (drawings.length) {
    var view = document.createElement("dialog"), large = document.createElement("img"), shut = document.createElement("button");
    view.className = "large";
    view.setAttribute("aria-label", "Larger picture");
    shut.type = "button";
    shut.textContent = "Close";
    view.appendChild(large);
    view.appendChild(shut);
    document.body.appendChild(view);
    drawings.forEach(function (d) {
      d.addEventListener("click", function () {
        large.src = d.getAttribute("data-large");
        large.alt = d.querySelector("img").alt;
        view.classList.toggle("whole", !d.closest(".work"));
        view.showModal();
        view.scrollTop = view.scrollLeft = 0;
      });
    });
    view.addEventListener("click", function () { view.close(); });
  }

  /* 5. This website is for looking, not for saving: right click, long press and dragging do nothing
        on pictures and films, and Ctrl+S is switched off. Printing is switched off in the style sheet. */
  ["contextmenu", "dragstart"].forEach(function (what) {
    document.addEventListener(what, function (e) {
      if (e.target.closest && e.target.closest("img, video, .large")) { e.preventDefault(); }
    });
  });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key || "").toLowerCase() === "s") { e.preventDefault(); }
  });
})();
