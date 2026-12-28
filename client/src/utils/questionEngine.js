export const FILLER_WORDS = ['um', 'uh', 'basically', 'actually', 'literally', 'you know', 'sort of', 'kind of', 'like'];

export function countFillerWords(text) {
  const lower = ' ' + String(text || '').toLowerCase() + ' ';
  let total = 0;
  for (const w of FILLER_WORDS) {
    const m = lower.match(new RegExp(`\\b${w}\\b`, 'gi'));
    if (m) total += m.length;
  }
  return total;
}

const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function generateResumeQuestions({ role, mode, difficulty, resumeData }) {
  const r = role || 'Software Developer';
  const out = [];
  const add = (question, source) => {
    if (!out.some((x) => x.question === question)) out.push({ question, source });
  };

  const projects = shuffle(resumeData?.projects || []);
  const skills = shuffle(resumeData?.skills || []);

  if (projects[0]) {
    add(
      `In your resume you highlight "${projects[0]}". Walk me through its architecture (${difficulty} level) and the toughest decision you made.`,
      'Resume · Project'
    );
  }
  if (skills[0]) {
    add(
      `Your resume lists ${skills[0]}. Describe a real bug or performance issue you solved using ${skills[0]}.`,
      `Resume · ${skills[0]}`
    );
  }
  if (projects[1]) {
    add(
      `Tell me about "${projects[1]}" on your resume—how did you test edge cases and handle deployment?`,
      'Resume · Project'
    );
  }
  if (skills[1]) {
    add(
      `Since ${skills[1]} is on your resume, what common pitfalls should developers avoid when scaling it?`,
      `Resume · ${skills[1]}`
    );
  }

  const fallback = mode === 'HR Interview'
    ? [
        `Tell me about a time you handled a tight deadline while working on a ${r} project.`,
        `How do you handle disagreements with teammates on product or technical choices?`,
        `Where do you want to grow professionally over the next two years?`,
        `Describe a mistake you made recently and what you changed afterward.`
      ]
    : [
        `How do you keep your ${r} codebase clean, tested, and maintainable as features grow?`,
        `Walk me through debugging a production API or UI failure under time pressure.`,
        `How do you use Git branching, PR reviews, and CI checks to ship safely?`,
        `Explain a technical trade-off you recently made between speed and scalability.`
      ];

  for (const q of shuffle(fallback)) {
    if (out.length >= 5) break;
    add(q, mode === 'HR Interview' ? 'Behavioral' : r);
  }
  return out.slice(0, 5);
}

export function evaluateAnswerLocal(answer, mode) {
  const cleaned = String(answer || '').trim();
  if (!cleaned) {
    return {
      score: 0, confidence: 0, communication: 0, correctness: 0, fillerCount: 0,
      feedback: 'You did not submit an answer.'
    };
  }
  const words = cleaned.split(/\s+/).filter(Boolean).length;
  const fillerCount = countFillerWords(cleaned);
  const techHits = ['api', 'state', 'react', 'node', 'mongodb', 'sql', 'docker', 'git', 'debug', 'test', 'cache', 'index', 'schema', 'jwt']
    .filter((t) => cleaned.toLowerCase().includes(t)).length;

  const round1 = (n) => Math.round(Math.max(1, Math.min(10, n)) * 10) / 10;
  const confidence = round1(3.0 + words * 0.12 - fillerCount * 0.45);
  const communication = round1(3.2 + words * 0.14 - fillerCount * 0.35);
  const correctness = round1((mode === 'Technical Interview' ? 2.8 + techHits * 1.1 : 3.4) + words * 0.11);
  const score = round1((confidence + communication + correctness) / 3);

  const feedback = fillerCount >= 3
    ? `Try reducing filler words (${fillerCount} detected like um/basically/like) to sound more confident.`
    : score >= 8
    ? 'Strong answer with clear structure and detail. Keep quantifying impact.'
    : 'Good start—add a specific example, trade-off, or measurable outcome.';

  return { score, confidence, communication, correctness, fillerCount, feedback };
}

export function buildIdealAnswer(question, mode) {
  const q = String(question || '').toLowerCase();
  if (mode === 'HR Interview' || q.includes('deadline') || q.includes('disagree')) {
    return 'Ideal STAR Structure: Situation (brief context), Task (your ownership), Action (2 specific steps), and Result (measurable outcome + learning).';
  }
  return 'Ideal Technical Structure: (1) High-level approach & why you chose it over alternatives, (2) One specific challenge or bug you solved, and (3) Measurable result or scaling consideration.';
}
