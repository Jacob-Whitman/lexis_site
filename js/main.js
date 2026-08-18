/* meow counter — shared across all visitors via Cloudflare Worker */

const API = 'https://lexi-meow-counter.jacobwhitmanarts.workers.dev';

function updateDisplay({ total, today, meows }) {
  const todayEl = document.getElementById('count-today');
  const totalEl = document.getElementById('count-total');
  const meowEl  = document.getElementById('count-meow');
  if (todayEl) todayEl.textContent = today;
  if (totalEl) totalEl.textContent = total;
  if (meowEl)  meowEl.textContent  = meows;
}

function initCopyButtons() {
  document.querySelectorAll('.code-textarea').forEach((el) => {
    el.addEventListener('click', () => el.select());
  });

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const snippet = btn.previousElementSibling;
      if (!snippet) return;
      try {
        await navigator.clipboard.writeText(snippet.value);
      } catch (e) {
        snippet.select();
        snippet.setSelectionRange(0, 99999);
        document.execCommand('copy');
      }
      const prevLabel = btn.textContent;
      btn.textContent = 'copied!';
      setTimeout(() => { btn.textContent = prevLabel; }, 1500);
    });
  });
}

async function init() {
  initCopyButtons();

  const meowBtn   = document.getElementById('meow-btn');
  if (!meowBtn) return; // not on home page

  const minusBtn  = document.getElementById('minus-btn');
  const plusBtn   = document.getElementById('plus-btn');
  const meowInput = document.getElementById('meow-input');

  // Load initial counts
  try {
    const res = await fetch(API);
    const counts = await res.json();
    updateDisplay(counts);
  } catch (e) {
    console.warn('meow counter unavailable', e);
  }

  meowBtn.addEventListener('click', async () => {
    if (meowInput) {
      const prev = meowInput.placeholder;
      meowInput.placeholder = 'meow!';
      setTimeout(() => { meowInput.placeholder = prev; }, 600);
    }
    try {
      const res = await fetch(API + '/meow', { method: 'POST' });
      updateDisplay(await res.json());
    } catch (e) { console.warn('meow failed', e); }
  });

  minusBtn.addEventListener('click', async () => {
    try {
      const res = await fetch(API + '/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta: -1 }),
      });
      updateDisplay(await res.json());
    } catch (e) { console.warn('adjust failed', e); }
  });

  plusBtn.addEventListener('click', async () => {
    try {
      const res = await fetch(API + '/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta: 1 }),
      });
      updateDisplay(await res.json());
    } catch (e) { console.warn('adjust failed', e); }
  });
}

document.addEventListener('DOMContentLoaded', init);
