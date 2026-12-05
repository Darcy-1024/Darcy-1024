import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderStreakSvg } from './render-streak-svg.mjs';

const token = process.env.STREAK_TOKEN || process.env.GITHUB_TOKEN;
const username = process.env.GITHUB_USERNAME || 'Darcy-1024';
const outDir = process.env.OUT_DIR || 'dist';
const timeZone = process.env.TIMEZONE || 'Asia/Shanghai';

if (!token) throw new Error('Set STREAK_TOKEN or GITHUB_TOKEN to query GitHub.');

async function graphql(query, variables) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw new Error(`GitHub GraphQL request failed (HTTP ${response.status}).`);

  const { data, errors } = await response.json();
  if (errors?.length) {
    throw new Error(`GitHub GraphQL: ${errors.map(({ message }) => message).join('; ')}`);
  }
  return data;
}

const todayParts = new Intl.DateTimeFormat('en', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).formatToParts(new Date());
const today = ['year', 'month', 'day']
  .map((type) => todayParts.find((part) => part.type === type).value)
  .join('-');
const currentYear = today.slice(0, 4);

const { user } = await graphql(`
  query ($login: String!) {
    user(login: $login) { createdAt }
  }
`, { login: username });
if (!user) throw new Error(`GitHub user not found: ${username}`);
const createdDate = user.createdAt.slice(0, 10);

const days = [];
for (let year = Number(createdDate.slice(0, 4)); year <= Number(currentYear); year++) {
  const firstDay = `${year}-01-01`;
  const lastDay = year === Number(currentYear) ? today : `${year}-12-31`;
  const { user: { contributionsCollection: { contributionCalendar: { weeks } } } } =
    await graphql(`
      query ($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              weeks { contributionDays { date contributionCount } }
            }
          }
        }
      }
    `, {
      login: username,
      from: `${firstDay}T00:00:00Z`,
      to: `${lastDay}T23:59:59Z`,
    });

  for (const { contributionDays } of weeks) {
    for (const { date, contributionCount } of contributionDays) {
      if (date >= firstDay && date <= lastDay) days.push({ date, count: contributionCount });
    }
  }
}
days.sort((a, b) => a.date.localeCompare(b.date));

const emptyStreak = { length: 0, start: null, end: null };
const dayMs = 24 * 60 * 60 * 1000;
const yesterday = Date.parse(today) - dayMs;
let previousActiveDay = -Infinity;
let totalContributions = 0;
let firstContributionDate;
let run = emptyStreak;
let currentStreak = emptyStreak;
let longestStreak = emptyStreak;

// Use UTC midnight for date-label arithmetic so DST cannot break a streak.
for (const { date, count } of days) {
  totalContributions += count;
  if (count <= 0) continue;
  firstContributionDate ??= date;

  const day = Date.parse(date);
  run = day - previousActiveDay === dayMs
    ? { length: run.length + 1, start: run.start, end: date }
    : { length: 1, start: date, end: date };
  previousActiveDay = day;

  if (run.length >= longestStreak.length) longestStreak = run;
  if (day >= yesterday) currentStreak = run;
}

const shortDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', month: 'short', day: 'numeric',
});
const fullDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric',
});

function formatStreak(streak) {
  if (streak.length === 0) return streak;
  const { length, start, end } = streak;
  const format = start.slice(0, 4) === currentYear && end.slice(0, 4) === currentYear
    ? shortDate
    : fullDate;
  return { length, start: format.format(new Date(start)), end: format.format(new Date(end)) };
}

const stats = {
  totalContributions,
  firstContributionDate: fullDate.format(new Date(firstContributionDate ?? createdDate)),
  currentStreak: formatStreak(currentStreak),
  longestStreak: formatStreak(longestStreak),
};

await mkdir(outDir, { recursive: true });
for (const theme of ['dark', 'light']) {
  await writeFile(join(outDir, `github-streak-${theme}.svg`), renderStreakSvg(stats, theme));
}

console.log(`${username}: ${totalContributions} contributions, ${currentStreak.length} days current, ${longestStreak.length} days longest. Wrote 2 SVGs to ${outDir}.`);
