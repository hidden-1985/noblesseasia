(() => {
  const map = document.getElementById('vnmap');
  const layer = map.querySelector('.vn-layer');
  const tools = map.querySelector('.vn-tools');
  const [plus, minus, reset] = tools.querySelectorAll('button');
  const pins = Array.from(layer.querySelectorAll('.vn-city'));
  const clamp = (n, limit) => Math.max(-limit, Math.min(n, limit));
  let zoom = 1, x = 0, y = 0, active = -1, drag = null;

  // Move the geographic layer while keeping the labels at reading size.
  function draw() {
    const height = map.clientHeight * zoom;
    const width = height * 10 / 3;
    x = clamp(x, Math.max(0, Math.min(width - map.clientWidth, height * .62) / 2));
    y = clamp(y, (height - map.clientHeight) / 2);
    layer.style.height = height + 'px';
    layer.style.width = width + 'px';
    layer.style.transform = 'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px)';
    plus.disabled = zoom >= 4;
    minus.disabled = zoom <= 1;
    map.style.touchAction = zoom > 1 ? 'none' : 'pan-y';
    map.style.cursor = zoom > 1 ? 'grab' : 'auto';
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === active));
      pins[i].classList.toggle('active', i === active);
    });
  }
  function home() {
    zoom = 1; x = y = 0; active = -1; draw();
  }
  function magnify(step) {
    const next = Math.max(1, Math.min(4, zoom + step));
    if (next === 1) return home();
    x *= next / zoom; y *= next / zoom; zoom = next; draw();
  }
  const buttons = Array.from(map.nextElementSibling.querySelectorAll('span'), (label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label.textContent;
    button.setAttribute('aria-controls', map.id);
    button.onclick = () => {
      if (active === i) return home();
      active = i;
      zoom = 2.5;
      const h = zoom * map.clientHeight;
      x = (.5 - parseFloat(pins[i].style.left) / 100) * h * 10 / 3;
      y = (.5 - parseFloat(pins[i].style.top) / 100) * h;
      draw();
    };
    label.replaceWith(button);
    return button;
  });
  plus.onclick = () => magnify(.5);
  minus.onclick = () => magnify(-.5);
  reset.onclick = home;
  map.addEventListener('pointerdown', e => {
    if (zoom === 1 || !e.isPrimary || e.button || tools.contains(e.target)) return;
    drag = {id:e.pointerId, dx:e.clientX - x, dy:e.clientY - y};
    map.setPointerCapture(e.pointerId);
  });
  map.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    x = e.clientX - drag.dx; y = e.clientY - drag.dy; active = -1; draw();
  });
  map.addEventListener('lostpointercapture', () => { drag = null; });
  let previous = map.clientHeight;
  new ResizeObserver(() => {
    if (map.clientHeight !== previous) {
      previous = map.clientHeight;
      home();
    } else draw();
  }).observe(map);
  tools.hidden = false;
  home();
})();
