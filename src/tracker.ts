type When = 'upcoming' | 'past' | 'all';

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Today's local date as `YYYY-MM-DD`, comparable with the data's dates. */
function today() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function matchesTerms(text: string, query: string) {
  return normalize(query)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => text.includes(term));
}

function initializeEvents(tracker: HTMLElement) {
  const controls = tracker.querySelector<HTMLElement>('[data-controls]');
  const list = tracker.querySelector<HTMLOListElement>('[data-events]');
  const count = tracker.querySelector<HTMLElement>('[data-count]');
  const empty = tracker.querySelector<HTMLElement>('[data-empty]');
  const search = tracker.querySelector<HTMLInputElement>('#event-search');
  const country = tracker.querySelector<HTMLSelectElement>('#event-country');
  const group = tracker.querySelector<HTMLSelectElement>('#event-group');
  const buttons = [
    ...tracker.querySelectorAll<HTMLButtonElement>('[data-when]'),
  ];
  if (!controls || !list || !count || !empty || !search || !country || !group)
    return;

  const date = today();
  const rows = [...list.querySelectorAll<HTMLLIElement>('[data-event]')].map(
    (element) => ({
      element,
      start: element.dataset.start ?? '',
      end: element.dataset.end ?? '',
      country: element.dataset.country ?? '',
      group: element.dataset.group ?? '',
      text: normalize(element.dataset.search ?? ''),
    }),
  );
  let when: When = 'upcoming';

  const update = () => {
    const ordered = when === 'past' ? [...rows].reverse() : rows;
    let shown = 0;
    for (const row of ordered) {
      const inTime =
        when === 'all' ||
        (when === 'upcoming' ? row.end >= date : row.end < date);
      const matches =
        inTime &&
        (!country.value || row.country === country.value) &&
        (!group.value || row.group === group.value) &&
        matchesTerms(row.text, search.value);
      row.element.hidden = !matches;
      list.append(row.element);
      if (matches) shown++;
    }
    const noun = shown === 1 ? 'event' : 'events';
    count.textContent =
      when === 'all' ? `${shown} ${noun}` : `${shown} ${when} ${noun}`;
    empty.hidden = shown > 0;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.when === when));
    }
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      when = (button.dataset.when as When) ?? 'upcoming';
      update();
    });
  }
  search.addEventListener('input', update);
  country.addEventListener('change', update);
  group.addEventListener('change', update);
  controls.hidden = false;
  update();
}

function initializeGroups(directory: HTMLElement) {
  const controls = directory.querySelector<HTMLElement>('[data-controls]');
  const search = directory.querySelector<HTMLInputElement>('#group-search');
  const count = directory.querySelector<HTMLElement>('[data-count]');
  const empty = directory.querySelector<HTMLElement>('[data-empty]');
  if (!controls || !search || !count || !empty) return;
  const cards = [
    ...directory.querySelectorAll<HTMLElement>('[data-group-card]'),
  ].map((element) => ({
    element,
    text: normalize(element.dataset.search ?? ''),
  }));

  const update = () => {
    let shown = 0;
    for (const card of cards) {
      const matches = matchesTerms(card.text, search.value);
      card.element.hidden = !matches;
      if (matches) shown++;
    }
    count.textContent = `${shown} of ${cards.length} groups`;
    empty.hidden = shown > 0;
  };
  search.addEventListener('input', update);
  controls.hidden = false;
  update();
}

/** `/` focuses the page's search box; Escape clears and leaves it. */
function initializeShortcuts() {
  const search = document.querySelector<HTMLInputElement>(
    'main input[type="search"]',
  );
  if (!search) return;
  document.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement | null;
    const typing = target?.closest('input, select, textarea');
    if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      search.focus();
      search.select();
    } else if (event.key === 'Escape' && target === search) {
      search.value = '';
      search.dispatchEvent(new Event('input'));
      search.blur();
    }
  });
}

function markCurrentPage() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document
    .querySelectorAll<HTMLAnchorElement>('.site-header nav a')
    .forEach((link) => {
      if (link.getAttribute('href') === `./${page}`) {
        link.setAttribute('aria-current', 'page');
      }
    });
}

export function initializeTracker() {
  markCurrentPage();
  initializeShortcuts();
  document
    .querySelectorAll<HTMLElement>('[data-tracker]')
    .forEach(initializeEvents);
  document
    .querySelectorAll<HTMLElement>('[data-group-directory]')
    .forEach(initializeGroups);
}
