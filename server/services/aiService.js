const axios = require('axios');

const FILLER_WORDS = ['um', 'uh', 'basically', 'actually', 'literally', 'you know', 'sort of', 'kind of', 'like'];

function countFillers(text) {
  const lower = ' ' + String(text || '').toLowerCase() + ' ';
  let count = 0;
  for (const w of FILLER_WORDS) {
    const m = lower.match(new RegExp(`\\b${w}\\b`, 'gi'));
    if (m) count += m.length;
  }
  return count;
}

async function callLLM(prompt, temperature = 0.7) {
  // Option 1: OpenRouter
  if (process.env.OPENROUTER_API_KEY) {
    const res = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 20000
      }
    );
    return res.data?.choices?.[0]?.message?.content || '';
  }

  // Option 2: Google Gemini REST API
  if (process.env.GEMINI_API_KEY) {
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
    const res = await axios.post(
      url,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature }
      },
      { timeout: 20000 }
    );
    return res.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  return '';
}

function safeParseJSON(raw) {
  try {
    const cleaned = String(raw || '').replace(/```json|```/gi, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

function shuffleList(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FOCUS_ANGLES = [
  'architecture, debugging, and real-world edge cases',
  'performance optimization, testing, and trade-offs',
  'data flow, error handling, and production reliability',
  'security, maintainability, and team collaboration'
];

async function generateInterviewQuestions({ role, experience, difficulty, mode, resumeMeta, excludeQuestions = [] }) {
  const projects = Array.isArray(resumeMeta?.projects) ? resumeMeta.projects : [];
  const skills = Array.isArray(resumeMeta?.skills) ? resumeMeta.skills : [];
  const projectsText = projects.join(', ') || 'None listed';
  const skillsText = skills.join(', ') || 'None listed';
  const expSummary = resumeMeta?.experienceSummary || 'Not provided';
  const angle = FOCUS_ANGLES[Math.floor(Math.random() * FOCUS_ANGLES.length)];
  const avoidText = excludeQuestions.length
    ? `\nDo NOT repeat or closely rephrase any of these already-asked questions:\n- ${excludeQuestions.slice(-10).join('\n- ')}`
    : '';

  const prompt = `
You are an expert interviewer conducting a ${mode} (${difficulty} level) for a ${role} candidate with "${experience}" experience.
Candidate resume projects: ${projectsText}
Candidate resume skills: ${skillsText}
Candidate experience summary: ${expSummary}
Session focus angle: ${angle} (seed: ${Date.now() % 100000})

Rules:
- Tailor question complexity strictly to ${difficulty} level and ${experience} experience.
- Ground questions directly in the candidate's listed resume projects, skills, and experience summary (or ${role} fundamentals if no resume was uploaded).
- Generate 5 unique, varied, non-generic questions.${avoidText}

Return strict JSON array only:
[{"question": "...", "source": "Resume · Project or Skill"}]
`;

  try {
    const raw = await callLLM(prompt, 0.9);
    const parsed = safeParseJSON(raw);
    if (Array.isArray(parsed) && parsed.length >= 1 && parsed[0].question) {
      return parsed.slice(0, 5).map((item) => ({
        question: String(item.question).trim(),
        source: String(item.source || mode).trim()
      }));
    }
  } catch (err) {
    console.warn('LLM question generation failed, using fallback:', err.message);
  }

  // Dynamic, shuffled fallback calibrated to resume, experience, difficulty, and mode
  const shuffledProjects = shuffleList(projects);
  const shuffledSkills = shuffleList(skills);
  const p1 = shuffledProjects[0] || `your recent ${role} project`;
  const p2 = shuffledProjects[1] || p1;
  const s1 = shuffledSkills[0] || role;
  const s2 = shuffledSkills[1] || 'Git & testing';
  const s3 = shuffledSkills[2] || 'API & data modeling';

  const pool = mode === 'HR Interview'
    ? [
        { question: `With ${experience} experience, tell me about a high-pressure deadline in "${p1}" and how you prioritized tasks.`, source: 'Resume · Project' },
        { question: `At a ${difficulty} level, how do you handle a technical disagreement with a teammate or manager?`, source: difficulty },
        { question: `What was the hardest feedback you received while working on ${s1}, and what did you change?`, source: `Resume · ${s1}` },
        { question: `Walk me through a mistake or production slip-up you made and how you took ownership of the fix.`, source: 'Behavioral' },
        { question: `Looking at your background (${experience}), what kind of ${role} problems motivate you most right now?`, source: role },
        { question: `How do you communicate complex ${s2} trade-offs to non-technical stakeholders?`, source: `Resume · ${s2}` }
      ]
    : [
        { question: `In "${p1}", what was the trickiest ${difficulty}-level architectural or debugging challenge you solved?`, source: 'Resume · Project' },
        { question: `Given your ${experience} experience with ${s1}, how do you diagnose and fix a performance bottleneck in ${s1}?`, source: `Resume · ${s1}` },
        { question: `For "${p2}", how did you structure error handling, edge cases, and testing before shipping?`, source: 'Resume · Project' },
        { question: `At a ${difficulty} level for a ${role}, what trade-offs do you evaluate when scaling ${s2}?`, source: `Resume · ${s2}` },
        { question: `How would you design and secure a ${role} feature using ${s3} if traffic grew 10x?`, source: `Resume · ${s3}` },
        { question: `Compare two approaches you considered while building "${p1}" and why you picked the final one.`, source: difficulty }
      ];

  const excludeSet = new Set(excludeQuestions.map((q) => q.toLowerCase()));
  const filtered = shuffleList(pool).filter((item) => !excludeSet.has(item.question.toLowerCase()));
  return (filtered.length >= 5 ? filtered : shuffleList(pool)).slice(0, 5);
}

async function evaluateAnswer({ question, answer, mode, difficulty }) {
  const cleaned = String(answer || '').trim();
  const fillerCount = countFillers(cleaned);
  if (!cleaned) {
    return {
      score: 0,
      confidence: 0,
      communication: 0,
      correctness: 0,
      fillerCount: 0,
      feedback: 'No answer submitted.',
      idealAnswer: 'Structure your response using clear context, key technical actions, and measurable outcomes.'
    };
  }

  const prompt = `
Evaluate this ${mode} (${difficulty}) interview answer strictly.
Question: ${question}
Candidate Answer: ${cleaned}
Detected filler words: ${fillerCount}

Return strict JSON only:
{
  "confidence": 0-10 number,
  "communication": 0-10 number,
  "correctness": 0-10 number,
  "feedback": "1-2 actionable sentences",
  "idealAnswer": "concise strong sample answer"
}
`;

  try {
    const raw = await callLLM(prompt, 0.3);
    const parsed = safeParseJSON(raw);
    if (parsed && typeof parsed.correctness === 'number') {
      const clamp = (n) => Math.round(Math.max(0, Math.min(10, Number(n) || 0)) * 10) / 10;
      const confidence = clamp(parsed.confidence);
      const communication = clamp(parsed.communication);
      const correctness = clamp(parsed.correctness);
      const score = clamp((confidence + communication + correctness) / 3);
      return {
        score,
        confidence,
        communication,
        correctness,
        fillerCount,
        feedback: String(parsed.feedback || ''),
        idealAnswer: String(parsed.idealAnswer || '')
      };
    }
  } catch (err) {
    console.warn('LLM answer evaluation failed, using rubric fallback:', err.message);
  }

  // Fallback rubric
  const words = cleaned.split(/\s+/).filter(Boolean).length;
  const r = (n) => Math.round(Math.max(1, Math.min(10, n)) * 10) / 10;
  const confidence = r(3.2 + words * 0.12 - fillerCount * 0.4);
  const communication = r(3.4 + words * 0.13 - fillerCount * 0.35);
  const correctness = r(3.0 + words * 0.14);
  const score = r((confidence + communication + correctness) / 3);
  return {
    score,
    confidence,
    communication,
    correctness,
    fillerCount,
    feedback: fillerCount >= 3
      ? `Try reducing filler words (${fillerCount} detected) to sound more confident.`
      : 'Good start—include a specific technical trade-off and measurable result.',
    idealAnswer: 'Break your answer into: (1) Context/Architecture, (2) Specific challenge & fix, and (3) Measurable outcome.'
  };
}

module.exports = { generateInterviewQuestions, evaluateAnswer };
