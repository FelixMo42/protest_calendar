export type EventType = 'Protest' | 'March' | 'Conference';

export interface TrackerEvent {
  /** Stable id, conventionally `YYYY-MM-DD-city`. */
  id: string;
  title: string;
  type: EventType;
  /** Local start date, `YYYY-MM-DD`. */
  date: string;
  /** Local end date for multi-day events, `YYYY-MM-DD`. */
  end?: string;
  city: string;
  country: string;
  /** Id of the organizing group in `groups.json`. */
  group: string;
  /** Organizer's event page or a news report; always https. */
  url: string;
}

export type GroupKind =
  'Global network' | 'Independent group' | 'National chapter';

export interface TrackerGroup {
  id: string;
  name: string;
  kind: GroupKind;
  country: string;
  url?: string;
  /** Public events calendar, if the group keeps one. */
  calendar?: string;
  /** Contact address shown as text when there is no website. */
  contact?: string;
  focus?: string;
}
