import { promises as fs } from "fs";
import path from "path";

export interface RawJobEmail {
  id: string;
  date: string;
  from: string;
  subject: string;
  snippet: string;
}

export interface JobEmail extends RawJobEmail {
  company: string;
  formattedDate: string;
  timestamp: number;
}

export interface LearningNote {
  source: string;
  path: string;
  mtime: number;
  title: string;
  headings: string[];
  tags: string[];
  words: number;
}

export interface LearningSourceGroup {
  source: string;
  noteCount: number;
  totalWords: number;
  notes: LearningNote[];
}

export interface SkillGapItem {
  skill: string;
  jobMentions: number;
  learningMatches: number;
  status: "covered" | "gap";
}

export interface GapEntry {
  skill: string;
  job_mentions: number;
  note_mentions: number;
  gap: number;
}

export interface DashboardData {
  jobs: JobEmail[];
  learningBySource: LearningSourceGroup[];
  totalLearningNotes: number;
  totalLearningWords: number;
  skillGaps: SkillGapItem[];
  gaps: GapEntry[];
}

const TRACKED_SKILLS = [
  "Java",
  "Spring Boot",
  "Kubernetes",
  "OpenShift",
  "Docker",
  "TypeScript",
  "Next.js",
  "React",
  "Python",
  "FastAPI",
  "AWS",
  "Kafka",
  "PySpark",
  "SQL",
  "Microservices",
  "AI",
  "Agentic",
  "System Design",
  "CI/CD",
  "Resilience",
];

function extractCompany(from: string): string {
  const nameMatch = from.match(/^([^<]+)</);
  if (nameMatch) {
    const rawName = nameMatch[1].trim().replace(/^["']|["']$/g, "");
    if (rawName) return rawName;
  }

  const emailMatch = from.match(/@([a-zA-Z0-9.-]+)/);
  if (emailMatch) {
    return emailMatch[1];
  }

  return from;
}

function formatDate(dateStr: string): { formattedDate: string; timestamp: number } {
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) {
    return { formattedDate: dateStr, timestamp: 0 };
  }

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(parsed));

  return { formattedDate, timestamp: parsed };
}

async function readJsonFile<T>(relativePath: string): Promise<T[]> {
  const filePath = path.join(process.cwd(), "..", "data", relativePath);
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function getDashboardData(): Promise<DashboardData> {
  const [rawJobs, rawLearning, rawGaps] = await Promise.all([
    readJsonFile<RawJobEmail>("jobs.json"),
    readJsonFile<LearningNote>("learning.json"),
    readJsonFile<GapEntry>("gaps.json"),
  ]);

  const jobs: JobEmail[] = rawJobs
    .map((job) => {
      const { formattedDate, timestamp } = formatDate(job.date);
      return {
        ...job,
        company: extractCompany(job.from),
        formattedDate,
        timestamp,
      };
    })
    .sort((a, b) => b.timestamp - a.timestamp);

  const sourceMap = new Map<string, LearningNote[]>();
  let totalLearningWords = 0;

  for (const note of rawLearning) {
    const source = note.source || "unknown";
    const existing = sourceMap.get(source) ?? [];
    existing.push(note);
    sourceMap.set(source, existing);
    totalLearningWords += note.words || 0;
  }

  const learningBySource: LearningSourceGroup[] = Array.from(sourceMap.entries())
    .map(([source, notes]) => {
      const sortedNotes = [...notes].sort((a, b) => b.mtime - a.mtime);
      const totalWords = sortedNotes.reduce((sum, n) => sum + (n.words || 0), 0);
      return {
        source,
        noteCount: sortedNotes.length,
        totalWords,
        notes: sortedNotes,
      };
    })
    .sort((a, b) => b.noteCount - a.noteCount);

  const jobTexts = jobs.map((j) => `${j.subject} ${j.snippet}`.toLowerCase());
  const learningTexts = rawLearning.map((n) =>
    `${n.title} ${n.headings.join(" ")} ${n.tags.join(" ")} ${n.path}`.toLowerCase()
  );

  const skillGaps: SkillGapItem[] = TRACKED_SKILLS.map((skill) => {
    const needle = skill.toLowerCase();
    const jobMentions = jobTexts.filter((text) => text.includes(needle)).length;
    const learningMatches = learningTexts.filter((text) => text.includes(needle)).length;
    return {
      skill,
      jobMentions,
      learningMatches,
      status: learningMatches > 0 ? ("covered" as const) : ("gap" as const),
    };
  }).sort(
    (a, b) =>
      (a.status === "gap" ? 0 : 1) - (b.status === "gap" ? 0 : 1) ||
      b.jobMentions - a.jobMentions ||
      b.learningMatches - a.learningMatches
  );

  return {
    jobs,
    learningBySource,
    totalLearningNotes: rawLearning.length,
    totalLearningWords,
    skillGaps,
    gaps: rawGaps,
  };
}
