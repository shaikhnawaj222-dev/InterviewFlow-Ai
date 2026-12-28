const pdfParse = require('pdf-parse');

const SKILL_DICTIONARY = [
  'React', 'Next.js', 'Vue', 'Angular', 'Node.js', 'Express', 'MongoDB',
  'PostgreSQL', 'MySQL', 'SQL', 'Firebase', 'Redis', 'JavaScript',
  'TypeScript', 'HTML', 'CSS', 'Tailwind CSS', 'Redux', 'GraphQL',
  'REST API', 'Python', 'Django', 'Flask', 'FastAPI', 'Pandas', 'NumPy',
  'Scikit-learn', 'TensorFlow', 'Power BI', 'Tableau', 'Java', 'Spring Boot',
  'C++', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Linux', 'Git',
  'GitHub', 'CI/CD', 'Flutter', 'React Native', 'JWT', 'Razorpay', 'Stripe',
  'Machine Learning', 'Data Structures', 'Algorithms'
];

async function extractResumeText(file) {
  if (!file || !file.buffer) return '';
  const lower = (file.originalname || '').toLowerCase();
  if (file.mimetype === 'application/pdf' || lower.endsWith('.pdf')) {
    const data = await pdfParse(file.buffer);
    return data.text || '';
  }
  return file.buffer.toString('utf8');
}

function parseResumeFields(rawText) {
  const text = String(rawText || '').replace(/\r/g, '\n');
  const lines = text.split(/\n+/).map((l) => l.trim()).filter((l) => l.length > 2);
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  const skills = SKILL_DICTIONARY.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-zA-Z0-9+#])${escaped}([^a-zA-Z0-9+#]|$)`, 'i').test(text);
  });

  const sectionBreak = /^(experience|work experience|internships?|education|skills|technical skills|certifications?|achievements?|summary|objective|languages|references)\b/i;
  const projHeading = /^(projects?|personal projects?|academic projects?|key projects?|major projects?)\b/i;
  const expHeading = /^(experience|work experience|internships?|employment)\b/i;

  const grabSection = (headingRe) => {
    const out = [];
    let inside = false;
    for (const line of lines) {
      const clean = line.replace(/^[:\-–—•*\d.]+\s*/, '').trim();
      if (!inside && headingRe.test(clean) && clean.length < 40) {
        inside = true;
        continue;
      }
      if (inside) {
        if (sectionBreak.test(clean) && !headingRe.test(clean) && clean.length < 36) break;
        if (clean.length >= 6 && clean.length <= 160) out.push(clean);
        if (out.length >= 10) break;
      }
    }
    return out;
  };

  const projLines = grabSection(projHeading);
  const expLines = grabSection(expHeading);

  const projects = [];
  for (const l of projLines) {
    const title = l.split(/\s+[|–—:-]\s+/)[0].replace(/^[-•*\s]+/, '').trim();
    if (title.length >= 4 && title.length <= 65 && !projects.includes(title)) {
      projects.push(title);
    }
    if (projects.length >= 4) break;
  }

  return {
    wordCount,
    projects,
    skills: skills.slice(0, 15),
    experienceSummary: expLines.slice(0, 2).join(' · ')
  };
}

module.exports = { extractResumeText, parseResumeFields };
