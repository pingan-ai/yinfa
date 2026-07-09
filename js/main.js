/* ===== 东北农村生活记忆之路 · 交互脚本 ===== */
(function () {
  "use strict";

  var STORE_FONT = "dbroad.font";
  var STORE_CONTRAST = "dbroad.contrast";
  var STORE_NOTES = "dbroad.notes";

  var body = document.body;

  /* ---------- 字号调节 ---------- */
  var fontBtns = document.querySelectorAll(".toolbar__btn[data-font]");

  function applyFont(size) {
    body.classList.remove("font-small", "font-normal", "font-large");
    body.classList.add("font-" + size);
    fontBtns.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-font") === size);
    });
    safeSet(STORE_FONT, size);
  }

  fontBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFont(btn.getAttribute("data-font"));
    });
  });

  /* ---------- 高对比模式 ---------- */
  var contrastBtn = document.getElementById("contrastBtn");

  function applyContrast(on) {
    body.classList.toggle("high-contrast", on);
    contrastBtn.setAttribute("aria-pressed", on ? "true" : "false");
    contrastBtn.textContent = on ? "普通色" : "高对比";
    safeSet(STORE_CONTRAST, on ? "1" : "0");
  }

  contrastBtn.addEventListener("click", function () {
    applyContrast(!body.classList.contains("high-contrast"));
  });

  /* ---------- 返回顶部 ---------- */
  var backTop = document.getElementById("backTop");
  window.addEventListener("scroll", function () {
    backTop.classList.toggle("is-visible", window.scrollY > 500);
  });
  backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- 留言墙（本地存储） ---------- */
  var form = document.getElementById("wallForm");
  var nameInput = document.getElementById("wallName");
  var textInput = document.getElementById("wallText");
  var notesBox = document.getElementById("wallNotes");

  function loadNotes() {
    try {
      return JSON.parse(safeGet(STORE_NOTES) || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveNotes(list) {
    safeSet(STORE_NOTES, JSON.stringify(list));
  }

  function renderNotes() {
    var list = loadNotes();
    notesBox.innerHTML = "";
    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "wall-tip";
      empty.textContent = "还没有留言，来当第一个讲故事的人吧～";
      notesBox.appendChild(empty);
      return;
    }
    list.forEach(function (note, idx) {
      var card = document.createElement("div");
      card.className = "wall-note";

      var name = document.createElement("p");
      name.className = "wall-note__name";
      name.textContent = "📌 " + note.name;

      var text = document.createElement("p");
      text.className = "wall-note__text";
      text.textContent = note.text;

      var del = document.createElement("button");
      del.className = "wall-note__del";
      del.type = "button";
      del.textContent = "✕";
      del.setAttribute("aria-label", "删除这条留言");
      del.addEventListener("click", function () {
        var cur = loadNotes();
        cur.splice(idx, 1);
        saveNotes(cur);
        renderNotes();
      });

      card.appendChild(del);
      card.appendChild(name);
      card.appendChild(text);
      notesBox.appendChild(card);
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = (textInput.value || "").trim();
    if (!text) {
      textInput.focus();
      return;
    }
    var name = (nameInput.value || "").trim() || "屯里的老乡";
    var list = loadNotes();
    list.unshift({ name: name, text: text, at: Date.now() });
    saveNotes(list);
    nameInput.value = "";
    textInput.value = "";
    renderNotes();
  });

  /* ---------- 本地存储安全包装（隐私模式下不报错） ---------- */
  function safeGet(k) {
    try { return window.localStorage.getItem(k); } catch (e) { return null; }
  }
  function safeSet(k, v) {
    try { window.localStorage.setItem(k, v); } catch (e) { /* 忽略 */ }
  }

  /* ---------- 初始化：恢复上次的偏好 ---------- */
  applyFont(safeGet(STORE_FONT) || "normal");
  applyContrast(safeGet(STORE_CONTRAST) === "1");
  renderNotes();
})();
