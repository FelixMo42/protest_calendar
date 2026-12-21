import { readFile } from 'node:fs/promises';

export const eventTypes = ['Protest', 'March', 'Conference'];
export const groupKinds = [
  'Global network',
  'Independent group',
  'National chapter',
];

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isDate(value) {
  if (!datePattern.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

function isHttps(value) {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function requireText(problems, at, record, fields) {
  for (const field of fields) {
    if (typeof record?.[field] !== 'string' || !record[field].trim()) {
      problems.push(`${at}: ${field} is required`);
    }
  }
}

/** Returns a list of problems; empty when the data is valid. */
export function validate(events, groups) {
  if (!Array.isArray(groups)) return ['groups.json must be an array'];
  if (!Array.isArray(events)) return ['events.json must be an array'];
  const problems = [];

  const groupIds = new Set();
  for (const [index, group] of groups.entries()) {
    const at = `groups[${index}] (${group?.id ?? '?'})`;
    if (!idPattern.test(group?.id ?? '')) {
      problems.push(`${at}: id must be lowercase-hyphenated`);
    } else if (groupIds.has(group.id)) {
      problems.push(`${at}: duplicate id`);
    } else groupIds.add(group.id);
    requireText(problems, at, group, ['name', 'country']);
    if (!groupKinds.includes(group?.kind)) {
      problems.push(`${at}: kind must be one of ${groupKinds.join(', ')}`);
    }
    for (const field of ['url', 'calendar']) {
      if (group?.[field] !== undefined && !isHttps(group[field])) {
        problems.push(`${at}: ${field} must be an https URL`);
      }
    }
  }

  const eventIds = new Set();
  for (const [index, event] of events.entries()) {
    const at = `events[${index}] (${event?.id ?? '?'})`;
    if (!idPattern.test(event?.id ?? '')) {
      problems.push(`${at}: id must be lowercase-hyphenated`);
    } else if (eventIds.has(event.id)) {
      problems.push(`${at}: duplicate id`);
    } else eventIds.add(event.id);
    requireText(problems, at, event, ['title', 'city', 'country']);
    if (!eventTypes.includes(event?.type)) {
      problems.push(`${at}: type must be one of ${eventTypes.join(', ')}`);
    }
    if (!isDate(event?.date ?? '')) {
      problems.push(`${at}: date must be a valid YYYY-MM-DD`);
    }
    if (event?.end !== undefined) {
      if (!isDate(event.end)) {
        problems.push(`${at}: end must be a valid YYYY-MM-DD`);
      } else if (event.end < event.date) {
        problems.push(`${at}: end is before date`);
      }
    }
    if (!groupIds.has(event?.group)) {
      problems.push(`${at}: group "${event?.group}" is not in groups.json`);
    }
    if (!isHttps(event?.url ?? '')) {
      problems.push(`${at}: url must be an https URL`);
    }
  }
  return problems;
}

export async function loadTrackerData() {
  const read = async (name) =>
    JSON.parse(
      await readFile(new URL(`../data/${name}`, import.meta.url), 'utf8'),
    );
  return {
    events: await read('events.json'),
    groups: await read('groups.json'),
  };
}
