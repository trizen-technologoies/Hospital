// A link like  ?for=St%20Anne%27s&town=Leeds  makes the demo speak to that hospital: it names them at
// the end of the website, on every centre page and on the patient services side. The name lasts
// for the visit.
const KEY = 'ellery:for';

export function personalisation() {
  const params = new URLSearchParams(location.search);
  const name = (params.get('for') ?? params.get('hospital'))?.trim().slice(0, 60);
  if (name) {
    const who = { name, town: params.get('town')?.trim().slice(0, 40) || '' };
    try {
      sessionStorage.setItem(KEY, JSON.stringify(who));
    } catch {
      // Without storage the name still shows on this page.
    }
    return who;
  }
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}

/** Writes the hospital's name into the page. Plain text only, so a link can't inject anything. */
export function personalise(who) {
  if (!who) return;
  for (const el of document.querySelectorAll('[data-for-name]')) el.textContent = who.name;
  for (const el of document.querySelectorAll('[data-for-line]')) {
    el.textContent = who.town ? `A concept for ${who.name} · ${who.town}` : `A concept for ${who.name}`;
  }
  document.documentElement.classList.add('is-for');
}
