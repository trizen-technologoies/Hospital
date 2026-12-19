import { HOSPITAL } from '../data/hospital.js';
import { clinicLines, clinicState, clock, londonNow, urgentState } from '../data/time.js';
import { initMap } from './map.js';

/** The Visit section: what's open right now, the hours with today marked, and the map. */
export function initVisit(root) {
  const urgent = root.querySelector('[data-urgent-status]');
  const clinics = root.querySelector('[data-clinic-status]');
  const table = root.querySelector('[data-hours] tbody');

  const show = () => {
    const u = urgentState();
    const c = clinicState();
    urgent.textContent = u.text;
    urgent.dataset.open = String(u.open);
    clinics.textContent = c.text;
    clinics.dataset.open = String(c.open);
  };

  const today = londonNow().weekday;
  const rows = clinicLines().map(
    (line) =>
      `<tr${line.days.includes(today) ? ' class="is-today"' : ''}><th scope="row">${line.label}</th><td>${line.hours}</td>${
        line.days.includes(today) ? '<td class="mono">Today</td>' : '<td></td>'
      }</tr>`,
  );
  rows.push(
    `<tr class="is-urgent"><th scope="row">Urgent care</th><td>Every day, ${clock(HOSPITAL.urgent[0])} – ${clock(HOSPITAL.urgent[1])}</td><td></td></tr>`,
    `<tr><th scope="row">Visiting</th><td>${clock(HOSPITAL.visiting[0])} – ${clock(HOSPITAL.visiting[1])}</td><td></td></tr>`,
  );
  table.innerHTML = rows.join('');

  show();
  setInterval(show, 30_000);
  initMap(root);
}
