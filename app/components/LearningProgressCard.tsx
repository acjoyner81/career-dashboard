import { LearningSourceGroup } from "@/lib/data";

interface LearningProgressCardProps {
  groups: LearningSourceGroup[];
  totalNotes: number;
  totalWords: number;
}

export function LearningProgressCard({
  groups,
  totalNotes,
  totalWords,
}: LearningProgressCardProps) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Learning Progress</h2>
          <p className="text-sm text-slate-400">
            Notes grouped by source ({totalWords.toLocaleString()} words)
          </p>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
          {totalNotes} notes
        </span>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
          No learning notes found in{" "}
          <code className="text-slate-300">data/learning.json</code>.
        </p>
      ) : (
        <div className="space-y-4">
          {groups.map((group) => {
            const share =
              totalNotes > 0 ? Math.round((group.noteCount / totalNotes) * 100) : 0;

            return (
              <div
                key={group.source}
                className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold capitalize text-white">
                    {group.source}
                  </span>
                  <span className="text-xs text-slate-400">
                    {group.noteCount} notes · {group.totalWords.toLocaleString()} words
                  </span>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${share}%` }}
                  />
                </div>

                <ul className="mt-3 space-y-1.5">
                  {group.notes.slice(0, 3).map((note) => (
                    <li
                      key={note.path}
                      className="flex items-center justify-between text-xs text-slate-300"
                    >
                      <span className="truncate pr-3">{note.title}</span>
                      <span className="shrink-0 text-slate-500">
                        {note.words}w
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
