import type { TrackerEvent, TrackerGroup } from '../data/types.ts';

export const eventTypes: string[];
export const groupKinds: string[];
export function validate(events: unknown, groups: unknown): string[];
export function loadTrackerData(): Promise<{
  events: TrackerEvent[];
  groups: TrackerGroup[];
}>;
