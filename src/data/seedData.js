export const CATEGORIES = [
  'Engineering',
  'Design',
  'Data & AI',
  'Product & Growth',
  'Career & Prep',
];

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const HOUR_MS = 60 * 60 * 1000;
const MIN_MS = 60 * 1000;

function makeSlot(id, baseMs, offsetMs) {
  const start = new Date(baseMs + offsetMs);
  // Round to nearest 15-minute mark for clean calendar display
  start.setSeconds(0, 0);
  const mins = start.getMinutes();
  start.setMinutes(Math.floor(mins / 15) * 15);
  const end = new Date(start.getTime() + HOUR_MS);
  return {
    id,
    startTime: start.toISOString(),
    endTime: end.toISOString(),
  };
}

export function createSeedState(baseNow = Date.now()) {
  const members = [
    {
      id: 'mem-1',
      name: 'Aarav Mehta',
      rollNumber: 'SS-2026-101',
      department: 'Computer Science',
      year: '3rd Year',
      credits: 10,
      avatarColor: '#4f46e5',
      initials: 'AM',
      bio: 'Systems builder, React & Node mentor, and campus hackathon lead.',
    },
    {
      id: 'mem-2',
      name: 'Diya Sharma',
      rollNumber: 'SS-2026-102',
      department: 'Interaction Design',
      year: '4th Year',
      credits: 10,
      avatarColor: '#7c3aed',
      initials: 'DS',
      bio: 'Design systems nerd helping student founders ship crisp interfaces.',
    },
    {
      id: 'mem-3',
      name: 'Rohan Verma',
      rollNumber: 'SS-2026-103',
      department: 'Data Science & AI',
      year: '3rd Year',
      credits: 10,
      avatarColor: '#2563eb',
      initials: 'RV',
      bio: 'Applied ML researcher focused on Python, RAG pipelines, and analytics.',
    },
    {
      id: 'mem-4',
      name: 'Meera Nair',
      rollNumber: 'SS-2026-104',
      department: 'Information Tech',
      year: '4th Year',
      credits: 10,
      avatarColor: '#0284c7',
      initials: 'MN',
      bio: 'Cloud, Docker & PostgreSQL specialist mentoring full-stack teams.',
    },
    {
      id: 'mem-5',
      name: 'Kabir Kapoor',
      rollNumber: 'SS-2026-105',
      department: 'Entrepreneurship',
      year: '2nd Year',
      credits: 10,
      avatarColor: '#6d28d9',
      initials: 'KK',
      bio: 'Student startup operator coaching pitch decks, GTM, and mock interviews.',
    },
  ];

  const offers = [
    {
      id: 'off-1',
      mentorId: 'mem-1',
      title: 'React State Architecture & Custom Hooks',
      category: 'Engineering',
      level: 'Intermediate',
      credits: 3,
      description:
        'Clean patterns for lifting state, avoiding stale closures, and structuring scalable React hooks without heavy libraries.',
      createdAt: new Date(baseNow - 72 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-1-past', baseNow, -2 * HOUR_MS),
        makeSlot('slot-1-a', baseNow, 50 * MIN_MS),
        makeSlot('slot-1-b', baseNow, 4 * HOUR_MS),
        makeSlot('slot-1-c', baseNow, 26 * HOUR_MS),
      ],
    },
    {
      id: 'off-2',
      mentorId: 'mem-2',
      title: 'Figma Auto-Layout & Component Tokens',
      category: 'Design',
      level: 'Beginner',
      credits: 2,
      description:
        'Go from messy frames to reusable design tokens, responsive auto-layout cards, and developer-ready handoff specs.',
      createdAt: new Date(baseNow - 68 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-2-a', baseNow, 75 * MIN_MS),
        makeSlot('slot-2-b', baseNow, 5 * HOUR_MS),
        makeSlot('slot-2-c', baseNow, 28 * HOUR_MS),
      ],
    },
    {
      id: 'off-3',
      mentorId: 'mem-3',
      title: 'Python Pandas & Exploratory Data Lab',
      category: 'Data & AI',
      level: 'Beginner',
      credits: 2,
      description:
        'Hands-on session cleaning messy CSV datasets, building pivot summaries, and spotting outliers with clean notebook habits.',
      createdAt: new Date(baseNow - 64 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-3-a', baseNow, 3 * HOUR_MS),
        makeSlot('slot-3-b', baseNow, 24 * HOUR_MS),
        makeSlot('slot-3-c', baseNow, 49 * HOUR_MS),
      ],
    },
    {
      id: 'off-4',
      mentorId: 'mem-4',
      title: 'Docker Compose & Local Postgres Setup',
      category: 'Engineering',
      level: 'Intermediate',
      credits: 3,
      description:
        'Containerize your full-stack app in one hour with persistent volumes, healthchecks, and zero environment drift.',
      createdAt: new Date(baseNow - 60 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-4-past', baseNow, -3 * HOUR_MS),
        makeSlot('slot-4-a', baseNow, 6 * HOUR_MS),
        makeSlot('slot-4-b', baseNow, 30 * HOUR_MS),
        makeSlot('slot-4-c', baseNow, 54 * HOUR_MS),
      ],
    },
    {
      id: 'off-5',
      mentorId: 'mem-5',
      title: '10-Slide Startup Pitch Deck Teardown',
      category: 'Product & Growth',
      level: 'Intermediate',
      credits: 4,
      description:
        'Live critique of your problem statement, traction narrative, unit economics, and investor Q&A prep.',
      createdAt: new Date(baseNow - 56 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-5-a', baseNow, 90 * MIN_MS),
        makeSlot('slot-5-b', baseNow, 7 * HOUR_MS),
        makeSlot('slot-5-c', baseNow, 31 * HOUR_MS),
      ],
    },
    {
      id: 'off-6',
      mentorId: 'mem-1',
      title: 'Graph Algorithms & Interview Patterns',
      category: 'Career & Prep',
      level: 'Advanced',
      credits: 5,
      description:
        'Master BFS, topological sort, Dijkstra, and union-find with dry-run templates for technical coding rounds.',
      createdAt: new Date(baseNow - 52 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-6-a', baseNow, 5 * HOUR_MS),
        makeSlot('slot-6-b', baseNow, 27 * HOUR_MS),
        makeSlot('slot-6-c', baseNow, 52 * HOUR_MS),
      ],
    },
    {
      id: 'off-7',
      mentorId: 'mem-2',
      title: 'UX Audit & Conversion Landing Critique',
      category: 'Design',
      level: 'Intermediate',
      credits: 3,
      description:
        'Bring your live prototype or site for a rapid visual hierarchy, accessibility contrast, and onboarding flow review.',
      createdAt: new Date(baseNow - 48 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-7-a', baseNow, 4 * HOUR_MS),
        makeSlot('slot-7-b', baseNow, 29 * HOUR_MS),
        makeSlot('slot-7-c', baseNow, 55 * HOUR_MS),
      ],
    },
    {
      id: 'off-8',
      mentorId: 'mem-3',
      title: 'Building Your First RAG Chatbot with Evals',
      category: 'Data & AI',
      level: 'Advanced',
      credits: 5,
      description:
        'Chunking strategies, embedding search, prompt grounding, and lightweight faithfulness checks in Python.',
      createdAt: new Date(baseNow - 44 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-8-a', baseNow, 8 * HOUR_MS),
        makeSlot('slot-8-b', baseNow, 33 * HOUR_MS),
        makeSlot('slot-8-c', baseNow, 57 * HOUR_MS),
      ],
    },
    {
      id: 'off-9',
      mentorId: 'mem-4',
      title: 'SQL Query Tuning & Indexing Workshop',
      category: 'Engineering',
      level: 'Advanced',
      credits: 4,
      description:
        'Read EXPLAIN ANALYZE plans, fix N+1 query bottlenecks, and pick composite indexes that actually stick.',
      createdAt: new Date(baseNow - 40 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-9-a', baseNow, 9 * HOUR_MS),
        makeSlot('slot-9-b', baseNow, 34 * HOUR_MS),
        makeSlot('slot-9-c', baseNow, 58 * HOUR_MS),
      ],
    },
    {
      id: 'off-10',
      mentorId: 'mem-5',
      title: 'User Discovery Interviews That Don’t Lie',
      category: 'Product & Growth',
      level: 'Beginner',
      credits: 1,
      description:
        'Mom-Test style question framing for student founders validating MVP ideas before writing a line of backend code.',
      createdAt: new Date(baseNow - 36 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-10-a', baseNow, 65 * MIN_MS),
        makeSlot('slot-10-b', baseNow, 10 * HOUR_MS),
        makeSlot('slot-10-c', baseNow, 36 * HOUR_MS),
      ],
    },
    {
      id: 'off-11',
      mentorId: 'mem-1',
      title: 'Git Rebase, Bisect & Clean PR Hygiene',
      category: 'Engineering',
      level: 'Beginner',
      credits: 1,
      description:
        'Stop fearing merge conflicts: learn interactive rebase, cherry-pick, and bisect workflows in 60 focused minutes.',
      createdAt: new Date(baseNow - 32 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-11-a', baseNow, 11 * HOUR_MS),
        makeSlot('slot-11-b', baseNow, 38 * HOUR_MS),
        makeSlot('slot-11-c', baseNow, 62 * HOUR_MS),
      ],
    },
    {
      id: 'off-12',
      mentorId: 'mem-2',
      title: 'Portfolio Case Study Storytelling',
      category: 'Career & Prep',
      level: 'Intermediate',
      credits: 2,
      description:
        'Structure internship case studies around impact, constraints, and trade-offs instead of generic screen dumps.',
      createdAt: new Date(baseNow - 28 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-12-a', baseNow, 12 * HOUR_MS),
        makeSlot('slot-12-b', baseNow, 40 * HOUR_MS),
        makeSlot('slot-12-c', baseNow, 64 * HOUR_MS),
      ],
    },
    {
      id: 'off-13',
      mentorId: 'mem-3',
      title: 'Prompt Engineering & Structured Outputs',
      category: 'Data & AI',
      level: 'Beginner',
      credits: 2,
      description:
        'Turn flaky LLM responses into reliable JSON schemas with few-shot examples and deterministic validation.',
      createdAt: new Date(baseNow - 24 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-13-a', baseNow, 14 * HOUR_MS),
        makeSlot('slot-13-b', baseNow, 42 * HOUR_MS),
        makeSlot('slot-13-c', baseNow, 66 * HOUR_MS),
      ],
    },
    {
      id: 'off-14',
      mentorId: 'mem-5',
      title: 'Resume & Behavioral Mock Interview',
      category: 'Career & Prep',
      level: 'Beginner',
      credits: 2,
      description:
        'Sharpen bullet metrics and practice 4 STAR behavioral stories with direct, actionable feedback.',
      createdAt: new Date(baseNow - 20 * HOUR_MS).toISOString(),
      slots: [
        makeSlot('slot-14-a', baseNow, 15 * HOUR_MS),
        makeSlot('slot-14-b', baseNow, 44 * HOUR_MS),
        makeSlot('slot-14-c', baseNow, 68 * HOUR_MS),
      ],
    },
  ];

  // Baseline verified reviews so sorting by rating works out-of-the-box and updates accurately on new completions
  const reviews = [
    {
      id: 'seed-rev-1',
      bookingId: 'seed-bk-1',
      offerId: 'off-1',
      reviewerId: 'mem-2',
      rating: 5,
      comment: 'Super clear mental model on custom hooks and effect cleanup.',
      createdAt: new Date(baseNow - 48 * HOUR_MS).toISOString(),
    },
    {
      id: 'seed-rev-2',
      bookingId: 'seed-bk-2',
      offerId: 'off-1',
      reviewerId: 'mem-3',
      rating: 4,
      comment: 'Practical refactoring examples we applied straight to our app.',
      createdAt: new Date(baseNow - 36 * HOUR_MS).toISOString(),
    },
    {
      id: 'seed-rev-3',
      bookingId: 'seed-bk-3',
      offerId: 'off-2',
      reviewerId: 'mem-1',
      rating: 5,
      comment: 'Finally understood nested auto-layout constraints!',
      createdAt: new Date(baseNow - 40 * HOUR_MS).toISOString(),
    },
    {
      id: 'seed-rev-4',
      bookingId: 'seed-bk-4',
      offerId: 'off-5',
      reviewerId: 'mem-4',
      rating: 5,
      comment: 'Trimmed our deck from 18 messy slides down to 10 crisp ones.',
      createdAt: new Date(baseNow - 30 * HOUR_MS).toISOString(),
    },
    {
      id: 'seed-rev-5',
      bookingId: 'seed-bk-5',
      offerId: 'off-6',
      reviewerId: 'mem-3',
      rating: 5,
      comment: 'Dijkstra dry-run template made graph problems click immediately.',
      createdAt: new Date(baseNow - 25 * HOUR_MS).toISOString(),
    },
    {
      id: 'seed-rev-6',
      bookingId: 'seed-bk-6',
      offerId: 'off-8',
      reviewerId: 'mem-1',
      rating: 4,
      comment: 'Great walkthrough on chunk overlap and retrieval scoring.',
      createdAt: new Date(baseNow - 20 * HOUR_MS).toISOString(),
    },
    {
      id: 'seed-rev-7',
      bookingId: 'seed-bk-7',
      offerId: 'off-10',
      reviewerId: 'mem-2',
      rating: 5,
      comment: 'Best 1-credit session on campus—saved us weeks of building the wrong thing.',
      createdAt: new Date(baseNow - 18 * HOUR_MS).toISOString(),
    },
    {
      id: 'seed-rev-8',
      bookingId: 'seed-bk-8',
      offerId: 'off-4',
      reviewerId: 'mem-5',
      rating: 4,
      comment: 'Got Postgres + Vite running together cleanly on the first try.',
      createdAt: new Date(baseNow - 14 * HOUR_MS).toISOString(),
    },
  ];

  const transactions = members.map((member, idx) => ({
    id: `tx-init-${member.id}`,
    txKey: `init:${member.id}`,
    memberId: member.id,
    type: 'STARTING_GRANT',
    amount: 10,
    balanceAfter: 10,
    relatedBookingId: null,
    description: 'Welcome grant: 10 starting SkillSwap credits',
    timestamp: new Date(baseNow - (80 - idx) * HOUR_MS).toISOString(),
  }));

  return {
    version: 1,
    activeMemberId: 'mem-1',
    clockOffsetMs: 0,
    members,
    offers,
    bookings: [],
    transactions,
    reviews,
  };
}
