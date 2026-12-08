import React, { useState } from 'react';
import {
  Bot,
  ExternalLink,
  Loader2,
  Play,
  RefreshCw,
  Send,
  Youtube,
} from 'lucide-react';
import type { AiMessage, ArticleRecord, VideoRecord } from '../types/platform.ts';

interface YoutubeClassesViewProps {
  videos: VideoRecord[];
  articles: ArticleRecord[];
  onSyncVideos: () => Promise<void>;
  onOpenArticle: (slug: string) => void;
}

export const YoutubeClassesView: React.FC<YoutubeClassesViewProps> = ({
  videos,
  articles,
  onSyncVideos,
  onOpenArticle,
}) => {
  const [selectedVideo, setSelectedVideo] = useState<VideoRecord | null>(videos[0] ?? null);
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const activeVideo = selectedVideo || videos[0] || null;
  const filteredVideos = videos.filter(
    (v) => topicFilter === 'all' || v.categorySlug === topicFilter
  );

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await onSyncVideos();
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            IAS Classroom with Prof. S. P. Goyal
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Official channel{' '}
            <a
              href="https://www.youtube.com/@IASClassroomwithProfSPGoyal"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0F294A] dark:text-amber-400 hover:underline inline-flex items-center gap-1"
            >
              <span>@IASClassroomwithProfSPGoyal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>{' '}
            · Embedded public lectures organized topic-wise alongside study material.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="https://www.youtube.com/@IASClassroomwithProfSPGoyal?sub_confirmation=1"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-red-700"
          >
            <Youtube className="h-4 w-4" />
            <span>Subscribe on YouTube</span>
          </a>

          <button
            type="button"
            disabled={isSyncing}
            onClick={handleSync}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing Channel...' : 'Refresh Latest Videos'}</span>
          </button>
        </div>
      </div>

      {/* Embedded Player */}
      {activeVideo && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="aspect-video w-full bg-slate-950">
              <iframe
                title={activeVideo.title}
                src={`https://www.youtube.com/embed/${activeVideo.youtubeVideoId}`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="capitalize font-semibold text-[#0F294A] dark:text-amber-400">
                  {activeVideo.categorySlug === 'science-tech'
                    ? 'Science & Technology'
                    : activeVideo.categorySlug}
                </span>
                {' · '}
                <span className="font-mono tabular-nums">{activeVideo.publishedAt}</span>
              </div>
              <h2 className="mt-1.5 text-lg font-bold text-slate-950 dark:text-white">
                {activeVideo.title}
              </h2>
              {activeVideo.description && (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {activeVideo.description}
                </p>
              )}
            </div>
          </div>

          {/* Recommended Related Articles */}
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h3 className="text-sm font-bold text-[#0F294A] dark:text-amber-400">
              Recommended Study Articles
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Read detailed notes, diagrams &amp; practice MCQs matching these lectures
            </p>
            <div className="mt-4 space-y-3">
              {articles.slice(0, 5).map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onOpenArticle(art.slug)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5 text-left hover:border-blue-600 cursor-pointer"
                >
                  <div className="text-xs font-semibold capitalize text-amber-700 dark:text-amber-400">
                    {art.categorySlug} · {art.publishedDate}
                  </div>
                  <div className="mt-1 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                    {art.title}
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Topic Filter */}
      <div className="flex flex-wrap gap-2">
        {[
          ['all', 'All Topics'],
          ['economy', 'Economy'],
          ['science-tech', 'Science & Tech'],
          ['polity', 'Polity'],
          ['geography', 'Geography'],
          ['history', 'History'],
          ['environment', 'Environment'],
          ['defence', 'Defence'],
        ].map(([cat, label]) => (
          <button
            key={cat}
            type="button"
            onClick={() => setTopicFilter(cat)}
            className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              topicFilter === cat
                ? 'border-[#0F294A] bg-[#0F294A] text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredVideos.map((vid) => (
          <button
            key={vid.id}
            type="button"
            onClick={() => {
              setSelectedVideo(vid);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-left hover:border-blue-600 cursor-pointer"
          >
            <div className="relative aspect-video w-full bg-slate-200 dark:bg-slate-800">
              <img
                src={`https://i.ytimg.com/vi/${vid.youtubeVideoId}/hqdefault.jpg`}
                alt={vid.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded bg-slate-950/85 px-2 py-1 text-xs font-semibold text-white">
                <Play className="h-3 w-3" />
                Watch
              </span>
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Youtube className="h-3.5 w-3.5 text-red-600" />
                <span className="capitalize">
                  {vid.categorySlug === 'science-tech' ? 'Science & Tech' : vid.categorySlug}
                </span>
                <span>·</span>
                <span className="font-mono tabular-nums">{vid.publishedAt}</span>
              </div>
              <h3 className="mt-1.5 text-sm font-bold text-slate-950 dark:text-white line-clamp-2">
                {vid.title}
              </h3>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

interface AiStudyAssistantViewProps {
  articles: ArticleRecord[];
  initialArticleId?: number | null;
  onAskAssistant: (payload: {
    question: string;
    articleId?: number | null;
    conversationId?: number | null;
    history: AiMessage[];
    taskType?: string;
  }) => Promise<{ answer: string; conversationId: number | null }>;
}

export const AiStudyAssistantView: React.FC<AiStudyAssistantViewProps> = ({
  articles,
  initialArticleId = null,
  onAskAssistant,
}) => {
  const [selectedArticleId, setSelectedArticleId] = useState<number | ''>(
    initialArticleId ?? (articles[0]?.id || '')
  );
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const sendPrompt = async (promptText: string, taskType?: string) => {
    if (!promptText.trim() || isLoading) return;
    const now = new Date().toISOString();
    const nextHistory: AiMessage[] = [
      ...messages,
      { role: 'user', content: promptText, timestamp: now },
    ];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const res = await onAskAssistant({
        question: promptText,
        articleId: selectedArticleId ? Number(selectedArticleId) : null,
        conversationId,
        history: messages,
        taskType,
      });
      setConversationId(res.conversationId);
      setMessages([
        ...nextHistory,
        { role: 'assistant', content: res.answer, timestamp: new Date().toISOString() },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assistant request failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    ['Simple Language Explanation', 'Explain this topic in simple, beginner-friendly English with an everyday example.'],
    ['UPSC Prelims & Mains Links', 'Generate UPSC-level Prelims points and a Mains GS analytical structure for this topic.'],
    ['Explain Diagram & Map', 'Explain the key diagram, working mechanism, and geographical map locations of this topic step by step.'],
    ['Compare Concepts', 'Compare the key institutions, policies, or concepts in this article in a clean tabular contrast.'],
    ['Revision Notes & Mnemonics', 'Create crisp 6-point Prelims revision notes and memory tricks for this topic.'],
  ] as const;

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-6 sm:px-6 lg:px-8 space-y-5">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-[#0F294A] dark:text-amber-400" />
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Smart AI Study Assistant
          </h1>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Grounded in IAS Classroom’s verified articles with explicit source citations. Explains current affairs, difficult concepts, PYQs, diagrams, and revision notes.
        </p>
      </div>

      {/* Article Context Selector */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
        <label
          htmlFor="ai-article-context"
          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Primary Verified Article Context
        </label>
        <select
          id="ai-article-context"
          value={selectedArticleId}
          onChange={(e) => {
            setSelectedArticleId(e.target.value ? Number(e.target.value) : '');
            setConversationId(null);
          }}
          className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        >
          <option value="">General UPSC / CDS / CAPF / AFCAT / BPSC Syllabus Mode</option>
          {articles.map((a) => (
            <option key={a.id} value={a.id}>
              [{a.categorySlug.toUpperCase()}] {a.title} ({a.sourceName})
            </option>
          ))}
        </select>

        {/* Quick Action Prompts */}
        <div className="mt-4 flex flex-wrap gap-2">
          {quickPrompts.map(([label, promptText]) => (
            <button
              key={label}
              type="button"
              disabled={isLoading}
              onClick={() => sendPrompt(promptText, label)}
              className="min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-blue-600 cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Transcript */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 min-h-[360px] flex flex-col justify-between">
        <div className="space-y-4 overflow-y-auto max-h-[500px] pr-1">
          {messages.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
              Select a verified article above or ask any question about UPSC, CDS, CAPF, AFCAT, or BPSC concepts.
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-4 text-sm leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'ml-auto max-w-[85%] bg-[#0F294A] text-white'
                    : 'mr-auto max-w-[92%] border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100'
                }`}
              >
                <div className="mb-1 text-[11px] font-semibold opacity-70">
                  {m.role === 'user' ? 'You' : 'IAS Classroom Study Assistant'}
                </div>
                {m.content}
              </div>
            ))
          )}
          {isLoading && (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing verified sources...</span>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="mt-4 flex items-center gap-2 border-t border-slate-200 dark:border-slate-800 pt-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask to explain a topic, PYQ, diagram/map, comparison, or create revision notes..."
            className="min-h-[44px] flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163A66] disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
