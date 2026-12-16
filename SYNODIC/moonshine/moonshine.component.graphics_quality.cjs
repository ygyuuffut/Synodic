/* Direct visible control; no workspace transit, native globals or URL policy. */
(function () {
  'use strict';
  var choices = ['Auto', 'Fast', 'Standard', 'Fancy', 'Ultra', 'Original'];

  function create(onDraft) {
    var root = document.createElement('label');
    var row = document.createElement('span');
    var label = document.createElement('span');
    var output = document.createElement('output');
    var track = document.createElement('span');
    var dots = document.createElement('span');
    var input = document.createElement('input');

    root.className = 'MOONSHINE-graphics-quality';
    root.setAttribute('data-MOONSHINE-owned', '');
    row.className = 'MOONSHINE-graphics-row';
    label.textContent = 'Graphics Quality';
    track.className = 'MOONSHINE-graphics-track';
    track.setAttribute('data-ms-slider', '');
    dots.className = 'MOONSHINE-graphics-dots';
    dots.setAttribute('data-ms-slider-marks', '');
    dots.setAttribute('aria-hidden', 'true');
    choices.forEach(function () { dots.append(document.createElement('i')); });
    input.type = 'range';
    input.min = '0';
    input.max = '5';
    input.step = '1';
    input.setAttribute('aria-label', 'Graphics Quality');
    input.setAttribute('translate', 'no');
    row.append(label, output);
    track.append(dots, input);
    root.append(row, track);
    input.addEventListener('input', function (event) {
      event.stopPropagation();
      onDraft(choices[Math.max(0, Math.min(5, Math.round(Number(input.value))))]);
    });
    input.addEventListener('change', function (event) { event.stopPropagation(); });

    return { root: root, input: input, update: function (draft, status) {
      input.value = String(choices.indexOf(draft));
      var text = draft === 'Auto' ? 'Auto (' + (status.autoEffective || status.effective) + ')' : draft;
      if (output.textContent !== text) output.textContent = text;
      input.setAttribute('aria-valuetext', text);
    } };
  }
  window.MOONSHINE_GRAPHICS_COMPONENT = Object.freeze({ create: create });
})();
