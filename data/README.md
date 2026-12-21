# Tracker data

Two JSON files hold everything the site lists. Types are in `types.ts`.

## `groups.json`

| Field      | Required | Notes                                                       |
| ---------- | -------- | ----------------------------------------------------------- |
| `id`       | yes      | Lowercase, hyphenated, unique. Events refer to it.          |
| `name`     | yes      |                                                             |
| `kind`     | yes      | `Global network`, `Independent group` or `National chapter` |
| `country`  | yes      | Country, or `International`                                 |
| `url`      | no       | https only                                                  |
| `calendar` | no       | Public events calendar, https only                          |
| `contact`  | no       | Shown as plain text, for groups with no website             |
| `focus`    | no       | One factual line                                            |

## `events.json`

| Field     | Required | Notes                                          |
| --------- | -------- | ---------------------------------------------- |
| `id`      | yes      | Unique; by convention `YYYY-MM-DD-city`        |
| `title`   | yes      |                                                |
| `type`    | yes      | `Protest`, `March` or `Conference`             |
| `date`    | yes      | Local start date, `YYYY-MM-DD`                 |
| `end`     | no       | Local end date for multi-day events            |
| `city`    | yes      |                                                |
| `country` | yes      |                                                |
| `group`   | yes      | A group `id` from `groups.json`                |
| `url`     | yes      | Organizer's event page or a news report; https |

The site decides which events are upcoming in the visitor's browser, so past
events never need to be removed by hand.

## Sources

The initial data (December 2026) came from
[pauseai.info/protests](https://pauseai.info/protests),
[pauseai.info/events/past](https://pauseai.info/events/past),
[pauseai.info/communities](https://pauseai.info/communities) and
[stoptherace.ai](https://stoptherace.ai/). Suggestions arrive as GitHub issues
through the forms in `.github/ISSUE_TEMPLATE/`.

Run `npm run data:check` after editing either file.
