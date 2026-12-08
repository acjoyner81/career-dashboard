import { SkillGapItem } from "@/lib/data";

interface SkillGapCardProps {
  skillGaps: SkillGapItem[];
}

export function SkillGapCard({ skillGaps }: SkillGapCardProps) {
  const coveredCount = skillGaps.filter((s) => s.status === "covered").length;
  const gapCount = skillGaps.length - coveredCount;

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Skill Gap Summary</h2>
          <p className="text-sm text-slate-400">
            Job email keywords compared against learning notes
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300">
            {coveredCount} covered
          </span>
          <span className="rounded-full bg-amber-500/15 px-3 py-1 text-amber-300">
            {gapCount} gaps
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {skillGaps.map((item) => {
          const isCovered = item.status === "covered";
          return (
            <div
              key={item.skill}
              className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-100">
                  {item.skill}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    isCovered
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {isCovered ? "Covered" : "Gap"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                <span>Jobs: {item.jobMentions}</span>
                <span>Notes: {item.learningMatches}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
