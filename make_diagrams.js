const fs = require('fs');
const path = require('path');

const W = 920;
const BG = '#11121b';
const BOX_FILL = '#1b1d2e';
const PILL_FILL = '#181a28';
const TEXT_MAIN = '#e6e6f0';
const TEXT_DIM = '#8b8fa3';
const ARROW_COLOR = '#565a73';

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function wrapLabel(label, maxLen) {
  if (label.length <= maxLen) return [label];
  const words = label.split(' ');
  let line1 = '', line2 = '';
  for (const w of words) {
    if ((line1 + ' ' + w).trim().length <= maxLen && !line2) {
      line1 = (line1 + ' ' + w).trim();
    } else {
      line2 = (line2 + ' ' + w).trim();
    }
  }
  return line2 ? [line1, line2] : [line1];
}

function buildDiagram({ subtitle, accent, steps, why }) {
  const n = steps.length;
  const margin = 40;
  const gap = 26;
  const boxW = (W - margin * 2 - gap * (n - 1)) / n;
  const boxH = 74;
  const boxY = 52;

  let boxes = '';
  let arrows = '';
  steps.forEach((step, i) => {
    const x = margin + i * (boxW + gap);
    const cx = x + boxW / 2;
    const lines = wrapLabel(step, 16);
    const lineHeight = 18;
    const startY = boxY + boxH / 2 - ((lines.length - 1) * lineHeight) / 2 + 5;

    boxes += `
    <rect x="${x}" y="${boxY}" width="${boxW}" height="${boxH}" rx="12"
      fill="${BOX_FILL}" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.5"/>
    <text x="${cx}" y="${boxY + 21}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif"
      font-size="11" fill="${accent}" font-weight="700" letter-spacing="1">STEP ${i + 1}</text>
    ${lines.map((l, li) => `<text x="${cx}" y="${startY + li * lineHeight}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="14" fill="${TEXT_MAIN}" font-weight="600">${esc(l)}</text>`).join('\n    ')}
    `;

    if (i < n - 1) {
      const ax = x + boxW + 4;
      const ay = boxY + boxH / 2;
      arrows += `
      <line x1="${ax}" y1="${ay}" x2="${ax + gap - 8}" y2="${ay}" stroke="${ARROW_COLOR}" stroke-width="2"/>
      <polygon points="${ax + gap - 8},${ay - 5} ${ax + gap + 2},${ay} ${ax + gap - 8},${ay + 5}" fill="${ARROW_COLOR}"/>
      `;
    }
  });

  // "Why choose it" pill row — only when the project actually has differentiators to sell
  let whySection = '';
  let H = boxY + boxH + 24;
  if (why && why.length) {
    const whyLabelY = boxY + boxH + 30;
    const pillY = whyLabelY + 12;
    const pillH = 32;
    const charW = 7.1;
    const padX = 16;
    const pillGap = 14;
    let cursorX = margin;
    let pills = '';
    why.forEach((text) => {
      const w = Math.round(text.length * charW + padX * 2);
      pills += `
    <rect x="${cursorX}" y="${pillY}" width="${w}" height="${pillH}" rx="16" fill="${PILL_FILL}" stroke="${accent}" stroke-opacity="0.45" stroke-width="1"/>
    <text x="${cursorX + 14}" y="${pillY + pillH / 2 + 5}" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="13" fill="${TEXT_MAIN}"><tspan fill="${accent}" font-weight="700">✓ </tspan>${esc(text)}</text>
    `;
      cursorX += w + pillGap;
    });
    whySection = `
  <text x="${margin}" y="${whyLabelY}" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="12" font-weight="700" letter-spacing="1" fill="${accent}">WHY THIS, NOT JUST ANOTHER APP</text>
  ${pills}`;
    H = pillY + pillH + 22;
  }

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="${W}" height="${H}" rx="18" fill="${BG}"/>
  <text x="${margin}" y="33" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="13" fill="${TEXT_DIM}">${esc(subtitle)}</text>
  ${boxes}
  ${arrows}${whySection}
</svg>`;
}

const projects = [
  {
    key: 'build-studio',
    title: '🧩 build-studio',
    subtitle: "What it's for: turning a raw idea into a shipped, documented product, solo",
    accent: '#AFA9EC',
    steps: ['Your idea', 'Validation gates', 'Stack + 51 role guides', 'Deployed & documented'],
    why: ['Simulates a 51-role team', 'Free-tier stack by default', 'Ships code and docs together'],
  },
  {
    key: 'claude-token-analyzer',
    title: '📊 claude-token-analyzer',
    subtitle: "What it's for: seeing exactly where your Claude Code usage and tokens go",
    accent: '#85B7EB',
    steps: ['Local Claude logs', 'Parsed, no API calls', 'Usage & leak analysis', 'Dashboard + daily tips'],
    why: ['Costs zero tokens to run', 'Flags the exact leak, not just a total', 'Gives daily tips, not just charts'],
  },
  {
    key: 'routine',
    title: '📅 রুটিন (routine)',
    subtitle: "What it's for: never missing a class, deadline, or assessment",
    accent: '#FAC775',
    steps: ['Your routine & deadlines', 'Stored offline-first', 'Synced across devices', "Today: what's next"],
    why: [],
  },
  {
    key: 'room-split',
    title: '💸 room-split',
    subtitle: "What it's for: splitting shared costs with roommates, fairly",
    accent: '#5DCAA5',
    steps: ['Add an expense', 'Auto-split roommates', 'Who owes what', 'Settle up & done'],
    why: [],
  },
  {
    key: 'smart-hospital-queue-management-system',
    title: '🏥 smart-hospital-queue-management-system',
    subtitle: "What it's for: a fair, transparent token queue for hospital outpatients",
    accent: '#D4A5F5',
    steps: ['Patient joins queue', 'Role-based token (4 roles)', 'Live position updates', 'Seen by doctor'],
    why: [],
  },
  {
    key: 'neuroverse',
    title: '🧠 NeuroVerse',
    subtitle: "What it's for: AI-assisted student wellness with anonymous peer support",
    accent: '#ED93B1',
    steps: ['Student signs in anonymously', 'Peer forum + mood logs', 'Llama 3.3 crisis detection', 'Guided support & chatbot'],
    why: [],
  },
  {
    key: 'bytewise',
    title: '💻 Bytewise',
    subtitle: "What it's for: learning to code through short, interactive lessons",
    accent: '#64B5F6',
    steps: ['Pick a track', 'Interactive lesson', 'Code & get instant feedback', 'Track progress'],
    why: [],
  },
  {
    key: 'gardenbondhu',
    title: '🌱 গার্ডেনবন্ধু (gardenbondhu)',
    subtitle: "What it's for: helping new gardeners grow plants with confidence",
    accent: '#9CCC65',
    steps: ['Tell us your space', 'Get plant recommendations', 'Follow care guides', 'Track growth'],
    why: [],
  },
  {
    key: 'ielts-master-bd',
    title: '📖 IELTS Master BD',
    subtitle: "What it's for: building IELTS vocabulary through daily spaced repetition",
    accent: '#F4A259',
    steps: ['Set a daily goal', 'Learn new words', 'Spaced repetition review', 'Track streak'],
    why: [],
  },
  {
    key: 'pustisathi',
    title: '🥗 পুষ্টিসাথী (pustisathi)',
    subtitle: "What it's for: personalized diet plans that fit your body and your budget",
    accent: '#81C995',
    steps: ['Enter body profile', 'Set your budget', 'Get a diet plan', 'Track daily intake'],
    why: [],
  },
  {
    key: 'dinsathi',
    title: '📅 দিনসাথী (dinsathi)',
    subtitle: "What it's for: a focused daily planner for tasks, habits, and deep work",
    accent: '#C9A66B',
    steps: ['Add tasks & habits', 'Build a streak', 'Start a focus timer', 'Review your day'],
    why: [],
  },
];

const outDir = path.join(__dirname, 'diagrams');
fs.mkdirSync(outDir, { recursive: true });
for (const p of projects) {
  const svg = buildDiagram(p);
  fs.writeFileSync(path.join(outDir, `${p.key}.svg`), svg, 'utf8');
  console.log('wrote', p.key);
}
