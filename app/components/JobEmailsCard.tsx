"use client";

import { useState } from "react";
import type { JobEmail } from "@/lib/data";

interface JobEmailsCardProps {
  jobs: JobEmail[];
}

function cleanSnippet(snippet: string): string {
  return snippet.replace(/[\u034f\u200b]/g, "").trim();
}

export function JobEmailsCard({ jobs }: JobEmailsCardProps) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const filteredJobs = normalizedQuery
    ? jobs.filter((job) => {
        const haystack =
          `${job.company} ${job.from} ${job.subject} ${cleanSnippet(job.snippet)}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      })
    : jobs;

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Incoming Job Emails</h2>
          <p className="text-sm text-slate-400">
            Latest recruiter &amp; opportunity messages
          </p>
        </div>
        <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300">
          {filteredJobs.length} / {jobs.length}
        </span>
      </div>

      <div className="relative mb-4">
        <svg
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by keyword, sender, or subject..."
          aria-label="Filter incoming job emails"
          className="w-full rounded-xl border border-slate-600 bg-slate-800/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/40"
        />
      </div>

      {filteredJobs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
          {jobs.length === 0 ? (
            <>
              No job emails found in{" "}
              <code className="text-slate-300">data/jobs.json</code>.
            </>
          ) : (
            <>No emails match &ldquo;{query}&rdquo;.</>
          )}
        </p>
      ) : (
        <ul className="divide-y divide-slate-800/80">
          {filteredJobs.map((job) => (
            <li key={job.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-indigo-300">
                  {job.company}
                </span>
                <time className="text-xs text-slate-400">{job.formattedDate}</time>
              </div>
              <h3 className="mt-1 text-sm font-medium text-slate-100">
                {job.subject}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                {cleanSnippet(job.snippet)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
