// Starfall Frontier — keyboard and mouse input.
// One place owns the key map and the click queue; the game loop consumes
// them each frame so a key press is never read twice or lost.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(), // keys pressed since last consume
    clicks: [], // {x, y} in canvas coordinates
    mouse: { x: 0, y: 0 },
    hoverWorld: null,
  };

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (!e.repeat) input.pressed.add(k);
    input.keys.add(k);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    input.keys.delete(k);
  });
  canvas.addEventListener('mousemove', (e) => {
    input.mouse = canvasPos(e);
  });
  canvas.addEventListener('click', (e) => {
    input.clicks.push(canvasPos(e));
  });
  return input;
}

export function consumePressed(input) {
  const out = input.pressed;
  input.pressed = new Set();
  return out;
}

export function consumeClicks(input) {
  const out = input.clicks;
  input.clicks = [];
  return out;
}

// Shared key bindings, documented on the title screen and the help panel.
export const KEYS = {
  THRUST_UP: ['w', 'ArrowUp'],
  THRUST_DOWN: ['s', 'ArrowDown'],
  THRUST_LEFT: ['a', 'ArrowLeft'],
  THRUST_RIGHT: ['d', 'ArrowRight'],
  SCAN: 'f',
  LAND: 'l',
  SHOP: 'u',
  PAUSE: 'p',
  MUTE: 'm',
  RESTART: 'r',
  HELP: 'h',
  CONFIRM: 'Enter',
  CANCEL: 'Escape',
};

export function anyKey(input, list) {
  return list.some((k) => input.keys.has(k));
}
