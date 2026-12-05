import React, { useState } from 'react';
import { Download, ExternalLink, FileText, Loader2, Server } from 'lucide-react';
import { OFFICIAL_PAPERS } from '../data/pyqQuestions.ts';

interface OfficialPapersViewProps {
  onPracticeYear: (year: 2023 | 2024 | 2025 | 2026) => void;
}

export const OfficialPapersView: React.FC<OfficialPapersViewProps> = ({
  onPracticeYear,
}) => {
  const [apiResponsePreview, setApiResponsePreview] = useState<string | null>(null);
  const [isFetchingApi, setIsFetchingApi] = useState(false);

  const handleTestQuestionApi = async () => {
    setIsFetchingApi(true);
    try {
      const res = await fetch('/api/upsc-prelims-2026-gs-questions?years=2021,2022,2023,2024,2025,2026');
      const data = await res.json();
      setApiResponsePreview(JSON.stringify(data, null, 2).slice(0, 2600));
    } catch (err) {
      setApiResponsePreview(
        `Error fetching /api/upsc-prelims-2026-gs-questions: ${
          err instanceof Error ? err.message : 'Unknown error'
        }`
      );
    } finally {
      setIsFetchingApi(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          UPSC Prelims Official GS-1 Papers (2023–2026) &amp; Question API
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Access the official UPSC Prelims GS Paper 1 PDFs directly or test the live UPSC Prelims GS Question JSON API.
        </p>
      </div>

      {/* Official PDF Papers Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {OFFICIAL_PAPERS.map((paper) => (
          <article
            key={paper.year}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {paper.year}
                </span>
                <span aria-hidden="true">·</span>
                <span>{paper.paperCode}</span>
                <span aria-hidden="true">·</span>
                <span>{paper.fileSize}</span>
              </div>
              <h2 className="mt-2 text-lg font-semibold text-slate-900">{paper.title}</h2>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onPracticeYear(paper.year as 2023 | 2024 | 2025 | 2026)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileText className="h-4 w-4" />
                <span>Practice {paper.year} MCQs</span>
              </button>

              <a
                href={paper.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <ExternalLink className="h-4 w-4" />
                <span>View PDF</span>
              </a>

              <a
                href={paper.fileUrl}
                download
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Live Question API Explorer */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              UPSC Prelims 2021–2026 GS Questions REST API
            </h2>
            <p className="mt-1 font-mono text-xs text-slate-600">
              GET /api/upsc-prelims-2026-gs-questions?years=2021,2022,2023,2024,2025,2026
            </p>
          </div>
          <button
            type="button"
            disabled={isFetchingApi}
            onClick={handleTestQuestionApi}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            {isFetchingApi ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Server className="h-4 w-4" />
            )}
            <span>Test Question API</span>
          </button>
        </div>

        {apiResponsePreview && (
          <pre className="mt-4 max-h-80 overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs text-slate-100">
            {apiResponsePreview}
          </pre>
        )}
      </section>
    </div>
  );
};
