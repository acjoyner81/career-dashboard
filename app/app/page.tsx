import { JobEmailsCard } from "@/components/JobEmailsCard";
import { LearningProgressCard } from "@/components/LearningProgressCard";
import { LearningSourceChart } from "@/components/LearningSourceChart";
import { SkillGapCard } from "@/components/SkillGapCard";
import { SkillGapsChart } from "@/components/SkillGapsChart";
import { getDashboardData } from "@/lib/data";

export const instant = false;

export default async function HomePage() {
  const {
    jobs,
    learningBySource,
    totalLearningNotes,
    totalLearningWords,
    skillGaps,
    gaps,
  } = await getDashboardData();

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Career Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Incoming job opportunities, learning progress, and skill gap analysis
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5">
              Jobs: <strong className="text-slate-200">{jobs.length}</strong>
            </span>
            <span className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5">
              Notes:{" "}
              <strong className="text-slate-200">{totalLearningNotes}</strong>
            </span>
          </div>
        </header>

        <SkillGapCard skillGaps={skillGaps} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SkillGapsChart gaps={gaps} />
          <LearningSourceChart groups={learningBySource} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <JobEmailsCard jobs={jobs} />
          <LearningProgressCard
            groups={learningBySource}
            totalNotes={totalLearningNotes}
            totalWords={totalLearningWords}
          />
        </div>
      </div>
    </main>
  );
}
