import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.js?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export const SKILL_DICTIONARY = [
  'React', 'Next.js', 'Vue', 'Angular', 'Node.js', 'Express', 'MongoDB',
  'PostgreSQL', 'MySQL', 'SQL', 'Firebase', 'Redis', 'JavaScript',
  'TypeScript', 'HTML', 'CSS', 'Tailwind CSS', 'Redux', 'GraphQL',
  'REST API', 'Python', 'Django', 'Flask', 'FastAPI', 'Pandas', 'NumPy',
  'Scikit-learn', 'TensorFlow', 'Power BI', 'Tableau', 'Java', 'Spring Boot',
  'C++', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Linux', 'Git',
  'GitHub', 'CI/CD', 'Flutter', 'React Native', 'JWT', 'Razorpay', 'Stripe',
  'Machine Learning', 'Data Structures', 'Algorithms'
];

export async function extractTextFromFile(file) {
  const lower = (file.name || '').toLowerCase();
  if (file.type === 'application/pdf' || lower.endsWith('.pdf')) {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    let out = '';
    for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let lastY = null;
      let line = '';
      for (const item of content.items) {
        const y = item.transform ? Math.round(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
          out += line.trim() + '\n';
          line = item.str;
        } else {
          line += (line ? ' ' : '') + item.str;
        }
        lastY = y;
      }
      if (line.trim()) out += line.trim() + '\n';
    }
    return out;
  }
  return await file.text();
}

export function parseResumeText(rawText) {
  const text = String(rawText || '').replace(/\r/g, '\n');
  const lines = text.split(/\n+/).map((l) => l.trim()).filter((l) => l.length > 2);
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  const skills = SKILL_DICTIONARY.filter((skill) => {
    const esc = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-zA-Z0-9+#])${esc}([^a-zA-Z0-9+#]|$)`, 'i').test(text);
  });

  const sectionBreak = /^(experience|work experience|internships?|education|skills|technical skills|certifications?|achievements?|summary|objective|languages|references)\b/i;
  const projHeading = /^(projects?|personal projects?|academic projects?|key projects?|major projects?)\b/i;
  const expHeading = /^(experience|work experience|internships?|employment)\b/i;

  const grabSection = (headingRe) => {
    const res = [];
    let inside = false;
    for (const line of lines) {
      const clean = line.replace(/^[:\-–—•*\d.]+\s*/, '').trim();
      if (!inside && headingRe.test(clean) && clean.length < 40) { inside = true; continue; }
      if (inside) {
        if (sectionBreak.test(clean) && !headingRe.test(clean) && clean.length < 36) break;
        if (clean.length >= 6 && clean.length <= 160) res.push(clean);
        if (res.length >= 10) break;
      }
    }
    return res;
  };

  const projects = [];
  for (const l of grabSection(projHeading)) {
    const title = l.split(/\s+[|–—:-]\s+/)[0].replace(/^[-•*\s]+/, '').trim();
    if (title.length >= 4 && title.length <= 65 && !projects.includes(title)) projects.push(title);
    if (projects.length >= 4) break;
  }

  return {
    wordCount,
    projects,
    skills: skills.slice(0, 12),
    experienceSummary: grabSection(expHeading).slice(0, 2).join(' · '),
    parsedReal: wordCount >= 15
  };
}
