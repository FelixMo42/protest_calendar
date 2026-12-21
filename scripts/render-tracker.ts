import type { TrackerEvent, TrackerGroup } from '../data/types.ts';
import { loadTrackerData } from './tracker-data.mjs';

const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function escapeHtml(value: string | number) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character]!;
  });
}

function shortDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return `${day} ${months[month! - 1]} ${year}`;
}

function options(values: string[]) {
  return [...new Set(values)]
    .sort((a, b) => a.localeCompare(b))
    .map((value) => `<option>${escapeHtml(value)}</option>`)
    .join('');
}

async function load() {
  const data = await loadTrackerData();
  const groupById = new Map(data.groups.map((group) => [group.id, group]));
  return { ...data, groupById };
}

function renderEvent(event: TrackerEvent, group: TrackerGroup) {
  const [, month, day] = event.date.split('-').map(Number);
  const year = event.date.slice(0, 4);
  const place = `${event.city}, ${event.country}`;
  const until = event.end ? ` · until ${shortDate(event.end)}` : '';
  const search = [event.title, place, group.name, event.type].join(' ');
  return `<li class="event" data-event data-start="${event.date}" data-end="${event.end ?? event.date}" data-country="${escapeHtml(event.country)}" data-group="${escapeHtml(group.name)}" data-search="${escapeHtml(search)}">
  <time class="event-day" datetime="${event.date}"><b>${day}</b><span>${months[month! - 1]} ${year}</span></time>
  <div>
    <h3><a href="${escapeHtml(event.url)}">${escapeHtml(event.title)}</a></h3>
    <p><span class="tag tag-${event.type.toLowerCase()}">${event.type}</span> ${escapeHtml(place)} · ${escapeHtml(group.name)}${until}</p>
  </div>
</li>`;
}

export async function renderEvents() {
  const { events, groupById } = await load();
  const sorted = [...events].sort(
    (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id),
  );
  const groupNames = sorted.map((event) => groupById.get(event.group)!.name);
  return `<section class="tracker" data-tracker aria-label="Events">
  <aside class="next" data-next hidden aria-live="polite"></aside>
  <div class="tracker-controls" data-controls hidden>
    <div class="segmented" role="group" aria-label="When">
      <button type="button" data-when="upcoming" aria-pressed="true">Upcoming</button>
      <button type="button" data-when="past" aria-pressed="false">Past</button>
      <button type="button" data-when="all" aria-pressed="false">All</button>
    </div>
    <label class="visually-hidden" for="event-search">Search events</label>
    <input id="event-search" type="search" placeholder="Search title, city or group" autocomplete="off">
    <label class="visually-hidden" for="event-country">Country</label>
    <select id="event-country"><option value="">All countries</option>${options(sorted.map((event) => event.country))}</select>
    <label class="visually-hidden" for="event-group">Group</label>
    <select id="event-group"><option value="">All groups</option>${options(groupNames)}</select>
  </div>
  <p class="tracker-count" data-count aria-live="polite">${events.length} events</p>
  <ol class="events" data-events>
${sorted.map((event) => renderEvent(event, groupById.get(event.group)!)).join('\n')}
  </ol>
  <p class="empty" data-empty hidden>No events match. New dates usually appear on the <a href="./groups.html#calendars">organizers' calendars</a> first.</p>
</section>`;
}

function renderGroup(group: TrackerGroup) {
  const links = [
    group.url ? `<a href="${escapeHtml(group.url)}">Website</a>` : '',
    group.calendar
      ? `<a href="${escapeHtml(group.calendar)}">Events calendar</a>`
      : '',
  ]
    .filter(Boolean)
    .join('');
  const search = [
    group.name,
    group.kind,
    group.country,
    group.focus ?? '',
  ].join(' ');
  return `<li class="group group-${group.kind === 'National chapter' ? 'chapter' : 'main'}" data-group-card data-search="${escapeHtml(search)}">
  <p class="group-meta"><span class="tag">${escapeHtml(group.kind)}</span> ${escapeHtml(group.country)}</p>
  <h3>${escapeHtml(group.name)}</h3>
  ${group.focus ? `<p>${escapeHtml(group.focus)}</p>` : ''}
  ${group.contact ? `<p>Contact: ${escapeHtml(group.contact)}</p>` : ''}
  ${links ? `<p class="group-links">${links}</p>` : ''}
</li>`;
}

export async function renderGroups() {
  const { groups } = await load();
  const order = ['Global network', 'Independent group', 'National chapter'];
  const sorted = [...groups].sort(
    (a, b) =>
      order.indexOf(a.kind) - order.indexOf(b.kind) ||
      a.name.localeCompare(b.name),
  );
  return `<section class="tracker" data-group-directory aria-label="Groups">
  <div class="tracker-controls" data-controls hidden>
    <label class="visually-hidden" for="group-search">Search groups</label>
    <input id="group-search" type="search" placeholder="Search groups or countries" autocomplete="off">
  </div>
  <p class="tracker-count" data-count aria-live="polite">${groups.length} groups</p>
  <ul class="groups">
${sorted.map(renderGroup).join('\n')}
  </ul>
  <p class="empty" data-empty hidden>No groups match.</p>
</section>`;
}

export async function renderCalendars() {
  const { groups } = await load();
  const withCalendar = groups
    .filter((group) => group.calendar)
    .sort((a, b) => a.name.localeCompare(b.name));
  return `<ul class="calendars">
${withCalendar.map((group) => `<li><a href="${escapeHtml(group.calendar!)}">${escapeHtml(group.name)}</a> <span>${escapeHtml(group.country)}</span></li>`).join('\n')}
</ul>`;
}

export const trackerMarkers = {
  '<!-- tracker:events -->': renderEvents,
  '<!-- tracker:groups -->': renderGroups,
  '<!-- tracker:calendars -->': renderCalendars,
};
