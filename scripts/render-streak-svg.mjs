const THEMES = {
  dark: {
    border: '#30363D',
    divider: '#30363D',
    ring: '#FF4D2E',
    fire: '#FF6B35',
    currNum: '#FF4D2E',
    currLabel: '#FFB347',
    sideNum: '#E6EDF3',
    sideLabel: '#E6EDF3',
    dates: '#8B949E',
  },
  light: {
    border: '#D0D7DE',
    divider: '#D0D7DE',
    ring: '#D9381E',
    fire: '#E85D26',
    currNum: '#D9381E',
    currLabel: '#C81E1E',
    sideNum: '#24292F',
    sideLabel: '#24292F',
    dates: '#57606A',
  },
};

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function formatRange(streak) {
  if (!streak.start) return 'No streak yet';
  if (!streak.end || streak.start === streak.end) return streak.start;
  return `${streak.start} - ${streak.end}`;
}

export function renderStreakSvg(stats, theme = 'dark') {
  const c = THEMES[theme];
  const totalNum = escapeXml(stats.totalContributions.toLocaleString('en-US'));
  const totalDates = escapeXml(
    stats.firstContributionDate ? `${stats.firstContributionDate} - Present` : 'Present',
  );
  const currNum = escapeXml(stats.currentStreak.length);
  const currDates = escapeXml(formatRange(stats.currentStreak));
  const longestNum = escapeXml(stats.longestStreak.length);
  const longestDates = escapeXml(formatRange(stats.longestStreak));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="195" viewBox="0 0 495 195" fill="none" role="img" aria-label="GitHub Streak Stats">
  <defs>
    <style>
      .num { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Ubuntu, Helvetica, Arial, sans-serif; font-weight: 700; font-size: 28px; }
      .label { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Ubuntu, Helvetica, Arial, sans-serif; font-weight: 500; font-size: 14px; }
      .curr-label { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Ubuntu, Helvetica, Arial, sans-serif; font-weight: 700; font-size: 14px; }
      .dates { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Ubuntu, Helvetica, Arial, sans-serif; font-weight: 400; font-size: 12px; }
    </style>
  </defs>

  <!-- Outer frame -->
  <rect x="0.5" y="0.5" width="494" height="194" rx="6" fill="none" stroke="${c.border}" stroke-width="1"/>

  <!-- Column dividers -->
  <line x1="165" y1="28" x2="165" y2="170" stroke="${c.divider}" stroke-width="1"/>
  <line x1="330" y1="28" x2="330" y2="170" stroke="${c.divider}" stroke-width="1"/>

  <!-- Left column: Total Contributions -->
  <g transform="translate(82.5, 0)">
    <text x="0" y="76" text-anchor="middle" fill="${c.sideNum}" class="num">${totalNum}</text>
    <text x="0" y="114" text-anchor="middle" fill="${c.sideLabel}" class="label">Total Contributions</text>
    <text x="0" y="146" text-anchor="middle" fill="${c.dates}" class="dates">${totalDates}</text>
  </g>

  <!-- Center column: Current Streak -->
  <g transform="translate(247.5, 0)">
    <!-- Ring with top gap for flame icon (center 0,71 r=39) -->
    <path d="M 13.34 34.35 A 39 39 0 1 1 -13.34 34.35" stroke="${c.ring}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    <!-- Flame icon centered at top of ring -->
    <g transform="translate(-12, 18)">
      <path d="M12.5 1.5C12.5 1.5 17.5 6.2 17.5 11.4C17.5 14.9 15.1 17.6 12 17.6C8.9 17.6 6.5 14.9 6.5 11.4C6.5 9.6 7.3 7.9 8.4 6.6C8.3 8.1 9 9.2 10 9.6C9.5 7.2 10.6 4.1 12.5 1.5ZM12 15.8C13.4 15.8 14.4 14.6 14.4 13.1C14.4 11.8 13.5 10.6 12.3 9.7C11.9 10.9 11.1 11.6 10.3 12C10 12.4 9.8 12.9 9.8 13.4C9.8 14.8 10.8 15.8 12 15.8Z" fill="${c.fire}"/>
    </g>
    <text x="0" y="81" text-anchor="middle" fill="${c.currNum}" class="num">${currNum}</text>
    <text x="0" y="143" text-anchor="middle" fill="${c.currLabel}" class="curr-label">Current Streak</text>
    <text x="0" y="168" text-anchor="middle" fill="${c.dates}" class="dates">${currDates}</text>
  </g>

  <!-- Right column: Longest Streak -->
  <g transform="translate(412.5, 0)">
    <text x="0" y="76" text-anchor="middle" fill="${c.sideNum}" class="num">${longestNum}</text>
    <text x="0" y="114" text-anchor="middle" fill="${c.sideLabel}" class="label">Longest Streak</text>
    <text x="0" y="146" text-anchor="middle" fill="${c.dates}" class="dates">${longestDates}</text>
  </g>
</svg>
`;
}
