import React, { useState } from 'react';
import {
  Bookmark,
  LogIn,
  LogOut,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type {
  BookmarkRecord,
  ResultRecord,
  RevisionNoteRecord,
} from '../types/platform.ts';

interface BookmarksViewProps {
  bookmarks: BookmarkRecord[];
  onOpenArticle: (slugOrId: string) => void;
  onRemoveBookmark: (id: number) => Promise<void>;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarks,
  onOpenArticle,
  onRemoveBookmark,
}) => {
  const { firebaseUser, signInWithGoogle } = useAuth();
  const [filterType, setFilterType] = useState<string>('all');

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-12 text-center">
        <Bookmark className="mx-auto h-8 w-8 text-slate-400" />
        <h1 className="mt-3 text-xl font-bold text-slate-950 dark:text-white">
          Sign in to access your Saved Bookmarks
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Your bookmarked current affairs articles, verified PYQs, and practice questions sync to your account.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A66] cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          <span>Sign in with Google</span>
        </button>
      </div>
    );
  }

  const filtered = bookmarks.filter(
    (b) => filterType === 'all' || b.itemType === filterType
  );

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
          Saved Bookmarks ({bookmarks.length})
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Revisit saved articles, verified PYQs, and high-yield questions.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'article', 'pyq', 'question'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterType(t)}
            className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
              filterType === t
                ? 'border-[#0F294A] bg-[#0F294A] text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            {t === 'all' ? 'All Saved' : `${t}s`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
          No bookmarks saved under this filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
            >
              <div>
                <div className="text-xs font-medium text-slate-500">
                  <span className="uppercase font-semibold text-[#0F294A] dark:text-amber-400">
                    {b.itemType}
                  </span>
                  {' · '}
                  <span className="capitalize">{b.category}</span>
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                  {b.title}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {b.itemType === 'article' && (
                  <button
                    type="button"
                    onClick={() => onOpenArticle(b.itemId)}
                    className="min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer"
                  >
                    Open Article
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Remove bookmark"
                  onClick={() => onRemoveBookmark(b.id)}
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface RevisionNotesViewProps {
  notes: RevisionNoteRecord[];
  onCreateNote: (payload: {
    title: string;
    content: string;
    categorySlug: string;
  }) => Promise<void>;
  onDeleteNote: (id: number) => Promise<void>;
}

export const RevisionNotesView: React.FC<RevisionNotesViewProps> = ({
  notes,
  onCreateNote,
  onDeleteNote,
}) => {
  const { firebaseUser, signInWithGoogle } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categorySlug, setCategorySlug] = useState('economy');
  const [isSaving, setIsSaving] = useState(false);

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-12 text-center">
        <h1 className="text-xl font-bold text-slate-950 dark:text-white">
          Sign in to manage Personal Revision Notes
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Save concise Mains &amp; Prelims revision notes synced safely to your account.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A66] cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          <span>Sign in with Google</span>
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setIsSaving(true);
    try {
      await onCreateNote({ title: title.trim(), content: content.trim(), categorySlug });
      setTitle('');
      setContent('');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
          Personal Revision Notes
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Create structured last-minute notes, constitutional article lists, and mnemonics.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_200px]">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title (e.g., RBI LAF Corridor & SDF Notes)"
            className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="economy">Economy</option>
            <option value="science-tech">Science &amp; Technology</option>
            <option value="polity">Polity</option>
            <option value="geography">Geography</option>
            <option value="history">History</option>
            <option value="environment">Environment</option>
            <option value="defence">Defence</option>
          </select>
        </div>

        <textarea
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write crisp revision bullet points, mnemonics, or static syllabus links..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100"
        />

        <button
          type="submit"
          disabled={isSaving || !title.trim() || !content.trim()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#163A66] disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{isSaving ? 'Saving...' : 'Save Revision Note'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {notes.map((n) => (
          <article
            key={n.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="capitalize font-semibold text-[#0F294A] dark:text-amber-400">
                  {n.categorySlug}
                </span>
                <span className="font-mono tabular-nums">
                  {String(n.updatedAt).slice(0, 10)}
                </span>
              </div>
              <h2 className="mt-1.5 text-base font-bold text-slate-950 dark:text-white">
                {n.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {n.content}
              </p>
            </div>

            <div className="mt-4 flex justify-end border-t border-slate-100 dark:border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => onDeleteNote(n.id)}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

interface StudentProfileViewProps {
  articles: import('../types/platform.ts').ArticleRecord[];
  pyqs: import('../types/platform.ts').PyqRecord[];
  vocabulary: import('../types/platform.ts').VocabularyWordRecord[];
  progress: import('../types/platform.ts').StudentProgressRecord | null;
  results: ResultRecord[];
  bookmarksCount: number;
  notesCount: number;
  onAddReminder: (text: string, dueDate: string) => Promise<void>;
  onToggleReminder: (id: string) => Promise<void>;
  onDeleteReminder: (id: string) => Promise<void>;
  onOpenArticle: (slug: string) => void;
  onNavigate: (route: import('../types/platform.ts').PageRoute) => void;
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  articles,
  pyqs,
  vocabulary,
  progress,
  results,
  bookmarksCount,
  notesCount,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onOpenArticle,
  onNavigate,
}) => {
  const { firebaseUser, profile, signInWithGoogle, logout, authFetch, refreshProfile } =
    useAuth();
  const [targetExam, setTargetExam] = useState(profile?.targetExam || 'UPSC');
  const [preferredMode, setPreferredMode] = useState<'easy' | 'deep'>(
    profile?.preferredMode || 'easy'
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [reminderText, setReminderText] = useState('');
  const [reminderDate, setReminderDate] = useState(() => new Date().toISOString().slice(0, 10));

  React.useEffect(() => {
    if (profile) {
      setTargetExam(profile.targetExam);
      setPreferredMode(profile.preferredMode);
    }
  }, [profile]);

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-[820px] px-4 py-12 text-center">
        <User className="mx-auto h-10 w-10 text-[#0F294A] dark:text-amber-400" />
        <h1 className="mt-3 text-2xl font-bold text-slate-950 dark:text-white">
          Personal Student Dashboard &amp; Study Tracker
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Sign in with Google to track your daily reading progress, PYQ practice, weekly vocabulary mastery, revision reminders, and exam-wise mock test scores.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A66] cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          <span>Sign in with Google</span>
        </button>
      </div>
    );
  }

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    const res = await authFetch('/api/me', {
      method: 'PATCH',
      body: JSON.stringify({ targetExam, preferredMode }),
    });
    if (res.ok) {
      await refreshProfile();
      setSavedNotice('Preferences updated successfully.');
    }
  };

  const readCount = progress?.readArticleSlugsJson?.length ?? 0;
  const vocabCount = progress?.learnedVocabIdsJson?.length ?? 0;
  const pyqCount = progress?.practicedPyqIdsJson?.length ?? 0;
  const reminders = progress?.remindersJson ?? [];

  const avgAccuracy =
    results.length > 0
      ? Math.round(results.reduce((sum, r) => sum + r.accuracyPct, 0) / results.length)
      : 0;

  const examTargets = ['UPSC', 'CDS', 'CAPF', 'AFCAT', 'BPSC'] as const;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
            Student Dashboard — {profile?.displayName || firebaseUser.displayName || 'Aspirant'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {firebaseUser.email} · Target:{' '}
            <span className="font-semibold text-[#0F294A] dark:text-amber-400">
              {profile?.targetExam || 'UPSC'}
            </span>{' '}
            · Role: <span className="capitalize font-semibold">{profile?.role || 'student'}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Core Preparation Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Articles Read</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums">
            {readCount}/{articles.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">PYQs Practiced</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums">
            {pyqCount}/{pyqs.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Weekly Vocab</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums">
            {vocabCount}/{vocabulary.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Tests Completed</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums">{results.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Avg Accuracy</div>
          <div className="mt-1 font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {avgAccuracy}%
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Saved / Notes</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums">
            {bookmarksCount} / {notesCount}
          </div>
        </div>
      </div>

      {/* Today's Current Affairs & Mock Performance Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Today&apos;s Current Affairs &amp; Reading Checklist
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('daily-affairs')}
              className="text-xs font-semibold text-[#0F294A] dark:text-amber-400 hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>
          <div className="space-y-2">
            {articles.slice(0, 4).map((art) => {
              const done = progress?.readArticleSlugsJson?.includes(art.slug);
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onOpenArticle(art.slug)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-left hover:border-blue-600 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase text-[#0F294A] dark:text-amber-400">
                      {art.categorySlug} · {art.publishedDate}
                    </div>
                    <div className="mt-0.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {art.title}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-semibold ${
                      done ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'
                    }`}
                  >
                    {done ? 'Read' : 'Unread'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Quiz &amp; Mock Test Accuracy Trend
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('mock-tests')}
              className="text-xs font-semibold text-[#0F294A] dark:text-amber-400 hover:underline cursor-pointer"
            >
              Take Mock Test →
            </button>
          </div>

          {results.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500">
              Complete a daily 10Q or 25Q mock test to view your accuracy trend chart.
            </div>
          ) : (
            <div className="space-y-2.5">
              {results.slice(0, 5).map((r) => (
                <div key={r.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate pr-2">
                      {r.testTitle} ({r.examTarget})
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[#0F294A] dark:text-amber-400">
                      {r.accuracyPct}% ({r.score}/{r.totalQuestions})
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0F294A] dark:bg-amber-500"
                      style={{ width: `${Math.min(100, Math.max(4, r.accuracyPct))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Exam-Wise Summary */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              Exam-Wise Attempts
            </div>
            <div className="grid grid-cols-5 gap-2">
              {examTargets.map((ex) => {
                const count = results.filter((r) => r.examTarget === ex).length;
                return (
                  <div
                    key={ex}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-center"
                  >
                    <div className="text-[11px] font-bold text-[#0F294A] dark:text-amber-400">
                      {ex}
                    </div>
                    <div className="font-mono text-sm font-bold tabular-nums">{count}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Revision Reminders & Study Preferences */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Revision Reminders &amp; Daily Targets
          </h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!reminderText.trim()) return;
              await onAddReminder(reminderText.trim(), reminderDate);
              setReminderText('');
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              type="text"
              value={reminderText}
              onChange={(e) => setReminderText(e.target.value)}
              placeholder="e.g., Revise Article 356 & RBI MPC tools"
              className="min-h-[42px] flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={reminderDate}
              onChange={(e) => setReminderDate(e.target.value)}
              className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono"
            />
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </button>
          </form>

          {reminders.length === 0 ? (
            <p className="text-xs text-slate-500">No revision reminders scheduled yet.</p>
          ) : (
            <div className="space-y-2">
              {reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onToggleReminder(rem.id)}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div
                      className={`text-xs sm:text-sm font-medium ${
                        rem.done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {rem.text}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">{rem.dueDate}</div>
                  </button>
                  <button
                    type="button"
                    aria-label="Delete reminder"
                    onClick={() => onDeleteReminder(rem.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Preferences Form */}
        <form
          onSubmit={handleSavePrefs}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Study Preferences
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Primary Target Exam
              </label>
              <select
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="UPSC">UPSC Civil Services</option>
                <option value="CDS">CDS</option>
                <option value="CAPF">CAPF</option>
                <option value="AFCAT">AFCAT</option>
                <option value="BPSC">BPSC</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Default Article Learning Mode
              </label>
              <select
                value={preferredMode}
                onChange={(e) => setPreferredMode(e.target.value as 'easy' | 'deep')}
                className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="easy">Easy Mode (Simple &amp; Visual)</option>
                <option value="deep">Deep Concept Mode (Analytical)</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#163A66] cursor-pointer"
            >
              Save Preferences
            </button>
            {savedNotice && (
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {savedNotice}
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
