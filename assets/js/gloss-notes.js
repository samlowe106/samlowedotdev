/* Keep hover/focus notes inside the viewport and horizontally scrolling tables:
   gloss-term.html's notes, and the card previews of [[Card Name]] in Magic
   posts (_plugins/mtg-card-refs.rb). A card preview has a fixed width and
   sits flush against its term (its own padding is the gap), since the
   pointer has to be able to cross onto it. */
(function () {
  'use strict';
  var active = null;
  var frame = 0;

  function place() {
    frame = 0;
    if (!active) return;
    var card = active.classList.contains('card-ref');
    var note = active.querySelector(card ? '.card-ref-pop' : '.gloss-note');
    if (!note) return;
    var gap = card ? 0 : 6;
    note.style.setProperty('--gloss-shift-x', '0px');
    note.style.setProperty('--gloss-shift-y', '0px');
    note.style.removeProperty('max-width');
    var left = 8;
    var right = document.documentElement.clientWidth - 8;
    var top = 8;
    var bottom = window.innerHeight - 8;
    var table = active.closest('.table-wrapper');
    if (table) {
      var box = table.getBoundingClientRect();
      left = Math.max(left, box.left + 2);
      right = Math.min(right, box.right - 2);
      top = Math.max(top, box.top + 2);
      bottom = Math.min(bottom, box.bottom - 2);
    }
    if (!card) note.style.maxWidth = Math.max(0, Math.min(260, right - left)) + 'px';
    var rect = note.getBoundingClientRect();
    var x = Math.max(left - rect.left, Math.min(0, right - rect.right));
    var y = 0;
    if (rect.top < top) {
      /* Prefer below the term if there is no room above it. */
      var term = active.getBoundingClientRect();
      y = term.bottom + gap - rect.top;
    }
    y = Math.max(top - rect.top, Math.min(y, bottom - rect.bottom));
    note.style.setProperty('--gloss-shift-x', x + 'px');
    note.style.setProperty('--gloss-shift-y', y + 'px');
  }

  function activate(event) {
    var term = event.target.closest('.gloss-term, .card-ref');
    if (term) { active = term; place(); }
  }

  document.addEventListener('pointerover', activate);
  document.addEventListener('focusin', activate);
  function schedule() {
    if (active && (active.matches(':hover') || active === document.activeElement) && !frame) {
      frame = requestAnimationFrame(place);
    }
  }
  document.addEventListener('scroll', schedule, { capture: true, passive: true });
  window.addEventListener('resize', schedule);
})();
