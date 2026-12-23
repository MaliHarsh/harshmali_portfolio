(function bendingTest(){
  'use strict';

  // The labeled bars link to the same full photographs as the fixture gallery.
  document.querySelectorAll('.pin').forEach(pin => {
    pin.addEventListener('click', event => {
      const button = document.querySelector(pin.hash);
      if (!button?.hasAttribute('aria-haspopup') || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      button.click();
    });
  });

  // Sorted [travel in mm, load in N] samples from MTS runs 1–3, November 19, 2026.
  // Keep each recorded point, including local peaks and the small initial force offset.
  function nearest(points, x) {
    if (x < points[0][0] || x > points[points.length - 1][0]) return null;
    let lo = 0, hi = points.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (points[mid][0] < x) lo = mid;
      else hi = mid;
    }
    return x - points[lo][0] <= points[hi][0] - x ? points[lo] : points[hi];
  }

  function chart(data) {
    const section = document.querySelector('#results');
    const slider = section.querySelector('#travel');
    const layout = section.querySelector('.chart-layout');
    const distance = section.querySelector('#distance');
    const series = ['PLA','ABS','TPU'].map(material => {
      const points = data[material];
      const css = '.' + material.toLowerCase();
      const path = section.querySelector('.traces ' + css);
      path.setAttribute('d', points.map(([x,y],i) =>
        `${i ? 'L' : 'M'}${(x*100).toFixed(2)},${(900-y*10).toFixed(2)}`).join(''));
      return {
        material, points,
        peak: points.reduce((a,b) => a[1] > b[1] ? a : b),
        dot: section.querySelector('.probe ' + css),
        readout: section.querySelector(css + ' dd'),
        button: section.querySelector(`[data-peak="${material}"]`)
      };
    });
    function display() {
      const x = slider.valueAsNumber;
      distance.value = x.toFixed(2) + ' mm';
      slider.parentElement.style.setProperty('--position', x * 8 + '%');
      const spoken = [distance.value];
      series.forEach(({points, peak, dot, readout, material, button}) => {
        const point = nearest(points,x);
        dot.hidden = !point;
        if (point) dot.style.bottom = (point[1]/90*100) + '%';
        readout.textContent = point ? point[1].toFixed(2) + ' N' : '—';
        button.classList.toggle('active', x === peak[0]);
        spoken.push(material + ' ' + (point ? readout.textContent : 'no reading'));
      });
      slider.setAttribute('aria-valuetext', spoken.join(', '));
    }
    slider.addEventListener('input', display);
    slider.addEventListener('keydown', e => {
      // Match arrow keys to a practical inspection interval, while peak buttons
      // retain the exact measured position for each run.
      const increment = {ArrowLeft: -.1, ArrowDown: -.1, ArrowRight: .1, ArrowUp: .1, PageUp: 1, PageDown: -1}[e.key];
      if (!increment) return;
      e.preventDefault();
      slider.valueAsNumber += increment;
      display();
    });
    for (const {button, peak} of series) {
      button.addEventListener('click', () => {
        slider.valueAsNumber = peak[0];
        display();
      });
    }
    section.querySelector('#plot-intro').textContent = 'Drag across the graph or use the arrow keys to compare loads at the same crosshead position. Select a filament below to jump to its highest recorded load.';
    layout.hidden = false;
    section.querySelector('.data-note').hidden = false;
    display();
  }

  fetch('assets/data/emch-213.json')
    .then(response => {
      if (!response.ok) throw new Error('Test readings unavailable');
      return response.json();
    })
    .then(chart)
    .catch(() => {
      document.querySelector('#plot-intro').textContent = 'The interactive curves could not load. The table below shows peak loads and initial slopes for all three runs.';
    });
})();
