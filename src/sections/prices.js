import { PACKAGES, centreById, money } from '../data/hospital.js';
import { gsap, reducedMotion } from '../lib/motion.js';

/**
 * Fixed prices: a list of packages and a card beside it. Picking a line rolls the card's price to
 * the new figure, digit by digit, and lists what it includes. "Book" carries the package's centre
 * into the booking.
 */
export function initPrices(root, { onBook }) {
  const list = root.querySelector('[data-price-list]');
  const card = root.querySelector('[data-price-card]');
  const name = card.querySelector('[data-price-name]');
  const meta = card.querySelector('[data-price-meta]');
  const figure = card.querySelector('[data-price-figure]');
  const monthly = card.querySelector('[data-price-monthly]');
  const line = card.querySelector('[data-price-line]');
  const includes = card.querySelector('[data-price-includes]');
  const book = card.querySelector('[data-price-book]');

  list.innerHTML = PACKAGES.map(
    (item, index) => `
      <li>
        <button type="button" role="radio" aria-checked="false" tabindex="-1" data-package="${item.id}">
          <span class="price-row__no mono">${String(index + 1).padStart(2, '0')}</span>
          <span class="price-row__name">${item.name}</span>
          <span class="price-row__centre mono">${item.centre ? centreById(item.centre).name : 'Any centre'}</span>
          <span class="price-row__price">${money(item.price)}</span>
        </button>
      </li>`,
  ).join('');

  const buttons = [...list.querySelectorAll('[data-package]')];
  let current = null;
  let shownText = '';

  const choose = (id, { focus = false } = {}) => {
    const item = PACKAGES.find((entry) => entry.id === id);
    current = item;
    buttons.forEach((button) => {
      const on = button.dataset.package === id;
      button.setAttribute('aria-checked', String(on));
      button.tabIndex = on ? 0 : -1;
      if (on && focus) button.focus();
    });
    name.textContent = item.name;
    meta.textContent = `${item.stay}${item.centre ? ` · ${centreById(item.centre).title}` : ''}`;
    line.textContent = item.line;
    includes.innerHTML = item.includes.map((text) => `<li>${text}</li>`).join('');
    monthly.textContent =
      item.price >= 1000 ? `or ${money(Math.ceil(item.price / 12))} a month for 12 months, interest-free` : 'Paid on the day, or billed to your insurer';
    book.querySelector('span').textContent = item.id === 'consult' ? 'Book a consultation' : 'Book a first appointment';
    roll(money(item.price));
  };

  /**
   * Each digit's width in this typeface, in ems. The serif's figures differ in width (a 1 is
   * narrow), so each reel's window is sized to the digit it lands on, or "£16,400" would read
   * "£1 6,400".
   */
  const digitWidths = () => {
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    figure.append(probe);
    const size = parseFloat(getComputedStyle(figure).fontSize);
    const widths = [...'0123456789'].map((digit) => {
      probe.textContent = digit;
      return probe.getBoundingClientRect().width / size;
    });
    probe.remove();
    return widths;
  };
  let widths = digitWidths();
  const fit = () => figure.querySelectorAll('.odo__col').forEach((col) => (col.style.width = `${widths[col.dataset.to].toFixed(3)}em`));
  // Measured again once the typeface has arrived.
  document.fonts.ready.then(() => {
    widths = digitWidths();
    fit();
  });

  /** Rolls the price to a new figure, each digit spinning on its own reel. */
  function roll(text) {
    const previous = shownText.replace(/\D/g, '');
    shownText = text;
    figure.setAttribute('aria-label', text);
    const digits = text.replace(/\D/g, '');
    figure.innerHTML = [...text]
      .map((char) => {
        if (!/\d/.test(char)) return `<span class="odo__sym" aria-hidden="true">${char}</span>`;
        return `<span class="odo__col" aria-hidden="true" data-to="${char}"><span class="odo__reel">${[...'0123456789']
          .map((d) => `<span>${d}</span>`)
          .join('')}</span></span>`;
      })
      .join('');
    fit();
    figure.querySelectorAll('.odo__col').forEach((col, index) => {
      const reel = col.firstElementChild;
      const to = Number(col.dataset.to);
      // Line the old figure up from the right, so units roll from units.
      const fromChar = previous[previous.length - (digits.length - index)];
      const from = fromChar === undefined ? 0 : Number(fromChar);
      if (reducedMotion) return gsap.set(reel, { yPercent: -to * 10 });
      gsap.fromTo(reel, { yPercent: -from * 10 }, { yPercent: -to * 10, duration: 1.1 + index * 0.08, ease: 'expo.out' });
    });
  }

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-package]');
    if (button) choose(button.dataset.package);
  });
  list.addEventListener('keydown', (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const at = buttons.findIndex((button) => button.dataset.package === current.id);
    choose(buttons[(at + step + buttons.length) % buttons.length].dataset.package, { focus: true });
  });
  book.addEventListener('click', () => onBook(current.centre ? { centre: current.centre } : {}));

  choose('knee');
}
