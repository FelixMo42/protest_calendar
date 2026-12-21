import { loadTrackerData, validate } from './tracker-data.mjs';

const { events, groups } = await loadTrackerData();
const problems = validate(events, groups);
if (problems.length) {
  console.error(problems.map((problem) => `- ${problem}`).join('\n'));
  process.exit(1);
}
console.log(
  `Tracker data is valid: ${events.length} events, ${groups.length} groups.`,
);
