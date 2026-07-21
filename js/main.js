/* meow counter — persists via localStorage */

const TOTAL_KEY = 'lexi_meow_total';
const TODAY_KEY = 'lexi_meow_today';
const DATE_KEY  = 'lexi_meow_date';
const MEOW_KEY  = 'lexi_meow_meows';

function todayStr() {
  return new Date().toDateString();
}

function loadCounts() {
  const storedDate = localStorage.getItem(DATE_KEY);
  let total = parseInt(localStorage.getItem(TOTAL_KEY) || '0', 10);
  let today = parseInt(localStorage.getItem(TODAY_KEY) || '0', 10);
  let meows = parseInt(localStorage.getItem(MEOW_KEY)  || '0', 10);

  if (storedDate !== todayStr()) {
    today = 0;
    localStorage.setItem(TODAY_KEY, '0');
    localStorage.setItem(DATE_KEY, todayStr());
  }

  return { total, today, meows };
}

function saveCounts(total, today, meows) {
  localStorage.setItem(TOTAL_KEY, String(total));
  localStorage.setItem(TODAY_KEY, String(today));
  localStorage.setItem(DATE_KEY, todayStr());
  localStorage.setItem(MEOW_KEY,  String(meows));
}

function updateDisplay(total, today, meows) {
  const todayEl = document.getElementById('count-today');
  const totalEl = document.getElementById('count-total');
  const meowEl  = document.getElementById('count-meow');
  if (todayEl) todayEl.textContent = today;
  if (totalEl) totalEl.textContent = total;
  if (meowEl)  meowEl.textContent  = meows;
}

function init() {
  const meowBtn   = document.getElementById('meow-btn');
  const minusBtn  = document.getElementById('minus-btn');
  const plusBtn   = document.getElementById('plus-btn');
  const meowInput = document.getElementById('meow-input');

  if (!meowBtn) return; // not on home page

  let { total, today, meows } = loadCounts();
  updateDisplay(total, today, meows);

  meowBtn.addEventListener('click', () => {
    meows += 1;
    saveCounts(total, today, meows);
    updateDisplay(total, today, meows);

    if (meowInput) {
      const prev = meowInput.placeholder;
      meowInput.placeholder = 'meow!';
      setTimeout(() => { meowInput.placeholder = prev; }, 600);
    }
  });

  minusBtn.addEventListener('click', () => {
    total -= 1;
    today -= 1;
    saveCounts(total, today, meows);
    updateDisplay(total, today, meows);
  });

  plusBtn.addEventListener('click', () => {
    total += 1;
    today += 1;
    saveCounts(total, today, meows);
    updateDisplay(total, today, meows);
  });
}

document.addEventListener('DOMContentLoaded', init);
