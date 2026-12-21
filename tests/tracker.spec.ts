import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import type { TrackerEvent, TrackerGroup } from '../data/types.ts';

const events: TrackerEvent[] = JSON.parse(
  await readFile('data/events.json', 'utf8'),
);
const groups: TrackerGroup[] = JSON.parse(
  await readFile('data/groups.json', 'utf8'),
);
const today = '2026-12-21';
const upcoming = events.filter((event) => (event.end ?? event.date) >= today);
const past = events.length - upcoming.length;

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${today}T12:00:00`));
});

test('shows upcoming events first and the next protest', async ({ page }) => {
  await page.goto('/');
  const list = page.locator('[data-event]:visible');
  await expect(list).toHaveCount(upcoming.length);
  await expect(page.getByText(`${upcoming.length} upcoming`)).toBeVisible();
  const first = [...upcoming].sort((a, b) => a.date.localeCompare(b.date))[0]!;
  await expect(page.locator('[data-next]')).toContainText(first.title);
});

test('switches between past, all and upcoming', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Past' }).click();
  await expect(page.locator('[data-event]:visible')).toHaveCount(past);
  await expect(page.getByRole('button', { name: 'Past' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const dates = await page
    .locator('[data-event]:visible')
    .evaluateAll((items) => items.map((item) => item.dataset.start ?? ''));
  expect(dates).toEqual([...dates].sort().reverse());
  await page.getByRole('button', { name: 'All' }).click();
  await expect(page.locator('[data-event]:visible')).toHaveCount(events.length);
});

test('filters by search, country and group together', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'All' }).click();
  await page.getByLabel('Country').selectOption('Canada');
  const canada = events.filter((event) => event.country === 'Canada');
  await expect(page.locator('[data-event]:visible')).toHaveCount(canada.length);
  await page.getByLabel('Search events').fill('montreal treaty');
  await expect(page.locator('[data-event]:visible')).toHaveCount(1);
  await page.getByLabel('Search events').fill('no such event');
  await expect(page.getByText('No events match.')).toBeVisible();
  await page.getByLabel('Search events').fill('');
  await page.getByLabel('Country').selectOption('');
  await page.getByLabel('Group').selectOption('Stop The AI Race');
  const race = events.filter((event) => event.group === 'stop-the-ai-race');
  await expect(page.locator('[data-event]:visible')).toHaveCount(race.length);
});

test('every event links to an https page', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page
    .locator('[data-event] h3 a')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(hrefs).toHaveLength(events.length);
  for (const href of hrefs) expect(href).toMatch(/^https:\/\//);
});

test('the groups directory lists and searches every group', async ({
  page,
}) => {
  await page.goto('/groups.html');
  await expect(page.locator('[data-group-card]:visible')).toHaveCount(
    groups.length,
  );
  await page.getByLabel('Search groups').fill('sweden');
  await expect(page.locator('[data-group-card]:visible')).toHaveCount(1);
  await expect(page.getByText(`1 of ${groups.length} groups`)).toBeVisible();
  const calendars = groups.filter((group) => group.calendar).length;
  await expect(page.locator('.calendars li')).toHaveCount(calendars);
});

test('suggestion links open the repository issue forms', async ({ page }) => {
  await page.goto('/suggest.html');
  for (const [name, template] of [
    ['Suggest an event', 'event.yml'],
    ['Suggest a group', 'group.yml'],
  ]) {
    await expect(page.getByRole('link', { name })).toHaveAttribute(
      'href',
      `https://github.com/FelixMo42/vole/issues/new?template=${template}`,
    );
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every event and group is still listed', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-event]:visible')).toHaveCount(
      events.length,
    );
    await page.goto('/groups.html');
    await expect(page.locator('[data-group-card]:visible')).toHaveCount(
      groups.length,
    );
  });
});

test('slash focuses search and Escape clears it', async ({ page }) => {
  await page.goto('/');
  await page.locator('body').press('/');
  const search = page.getByLabel('Search events');
  await expect(search).toBeFocused();
  await search.pressSequentially('london');
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(search).not.toBeFocused();
});
