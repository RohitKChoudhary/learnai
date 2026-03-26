import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Lock, ChevronRight, BookOpen, Code2, Brain, Menu, X, Sparkles, ArrowLeft } from 'lucide-react'
import { courseApi, progressApi } from '@/lib/api'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import ChapterQuiz from '@/components/quiz/ChapterQuiz'
import CodingLabPanel from '@/components/coding/CodingLabPanel'

export default function CourseView() {
  const { courseId } = useParams()
  const nav = useNavigate()
  const [activeTopicIdx, setActiveTopicIdx] = useState(0)
  const [view, setView] = useState<'content' | 'quiz' | 'lab'>('content')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: () => courseApi.get(courseId!),
    enabled: !!courseId,
  })

  const { data: progress = [] } = useQuery({
    queryKey: ['progress', courseId],
    queryFn: () => progressApi.get(courseId!),
    enabled: !!courseId,
  })

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="space-y-3 w-full max-w-sm">
        <div className="h-5 skeleton" />
        <div className="h-4 skeleton w-2/3" />
        <div className="h-4 skeleton w-1/2" />
      </div>
    </div>
  )

  if (!course) return (
    <div className="flex items-center justify-center min-h-screen text-muted">Course not found</div>
  )

  const topics = course.topics || []
  const topic = topics[activeTopicIdx]
  const progressMap = Object.fromEntries((progress as any[]).map((p: any) => [p.topic_id, p]))

  const isUnlocked = (idx: number) => {
    if (idx === 0) return true
    const prevTopic = topics[idx - 1]
    return progressMap[prevTopic?.id]?.is_completed === true
  }

  const topicProgress = progressMap[topic?.id]
  const completionPct = topics.length > 0
    ? Math.round((Object.keys(progressMap).filter(k => progressMap[k].is_completed).length / topics.length) * 100)
    : 0

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 200 }}
            className="w-72 shrink-0 border-r border-border bg-surface flex flex-col overflow-hidden"
          >
            {/* Sidebar header */}
            <div className="p-4 border-b border-border">
              <button onClick={() => nav('/dashboard')}
                className="flex items-center gap-1.5 text-muted hover:text-white text-xs transition-colors mb-3">
                <ArrowLeft size={12} /> Back to Dashboard
              </button>
              <h2 className="font-semibold text-white text-sm leading-tight line-clamp-2">{course.title}</h2>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${completionPct}%` }} />
                </div>
                <span className="text-xs text-muted">{completionPct}%</span>
              </div>
            </div>

            {/* Chapter list */}
            <nav className="flex-1 overflow-y-auto p-2">
              {topics.map((t: any, idx: number) => {
                const unlocked = isUnlocked(idx)
                const completed = progressMap[t.id]?.is_completed
                const active = idx === activeTopicIdx
                return (
                  <button
                    key={t.id}
                    onClick={() => { if (unlocked) { setActiveTopicIdx(idx); setView('content') } }}
                    disabled={!unlocked}
                    className={`w-full text-left flex items-start gap-3 px-3 py-3 rounded-xl mb-1 transition-all group
                      ${active ? 'bg-accent/15 text-white' : unlocked ? 'hover:bg-white/5 text-muted hover:text-white' : 'opacity-40 cursor-not-allowed text-muted'}`}
                  >
                    <span className="shrink-0 mt-0.5">
                      {completed
                        ? <CheckCircle2 size={15} className="text-success" />
                        : !unlocked
                        ? <Lock size={14} />
                        : <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center text-[9px] font-bold
                            ${active ? 'border-accent text-accent' : 'border-muted'}`}>
                            {idx + 1}
                          </span>
                      }
                    </span>
                    <span className="text-sm leading-tight">{t.title}</span>
                  </button>
                )
              })}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="h-12 border-b border-border flex items-center px-4 gap-3 shrink-0">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="btn-ghost p-2 text-muted">
            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
          {topic && (
            <div className="flex items-center gap-2 ml-1">
              <span className="text-muted text-xs">Ch. {activeTopicIdx + 1}</span>
              <ChevronRight size={12} className="text-border" />
              <span className="text-sm font-medium text-white truncate max-w-xs">{topic.title}</span>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2">
            {topic && (
              <>
                <button onClick={() => setView('content')}
                  className={`badge cursor-pointer transition-colors ${view === 'content' ? 'bg-accent/20 text-accent' : 'bg-border/50 text-muted hover:text-white'}`}>
                  <BookOpen size={11} /> Content
                </button>
                <button onClick={() => setView('quiz')}
                  className={`badge cursor-pointer transition-colors ${view === 'quiz' ? 'bg-accent/20 text-accent' : 'bg-border/50 text-muted hover:text-white'}`}>
                  <Brain size={11} /> Quiz
                </button>
                {course.is_coding && topic.coding_lab && (
                  <button onClick={() => setView('lab')}
                    className={`badge cursor-pointer transition-colors ${view === 'lab' ? 'bg-success/20 text-success' : 'bg-border/50 text-muted hover:text-white'}`}>
                    <Code2 size={11} /> Lab
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto">
          {!topic ? (
            <div className="flex items-center justify-center h-full text-muted">Select a chapter</div>
          ) : view === 'content' ? (
            <div className="max-w-3xl mx-auto px-6 py-10">
              {/* AI Summary pill */}
              {topic.ai_summary && (
                <div className="card p-4 mb-8 flex items-start gap-3 bg-accent/5 border-accent/20">
                  <Sparkles size={16} className="text-accent shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-accent font-medium mb-1">AI Summary</p>
                    <p className="text-sm text-muted leading-relaxed">{topic.ai_summary}</p>
                  </div>
                </div>
              )}
              <div className="prose-learnai">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{topic.content}</ReactMarkdown>
              </div>
              {/* Next chapter button */}
              <div className="mt-12 pt-8 border-t border-border flex justify-between">
                <button
                  onClick={() => setView('quiz')}
                  className="btn-primary">
                  <Brain size={15} /> Take Chapter Quiz
                </button>
                {activeTopicIdx < topics.length - 1 && topicProgress?.is_completed && (
                  <button
                    onClick={() => { setActiveTopicIdx(i => i + 1); setView('content') }}
                    className="btn-ghost text-white">
                    Next Chapter <ChevronRight size={15} />
                  </button>
                )}
              </div>
            </div>
          ) : view === 'quiz' ? (
            <ChapterQuiz
              topic={topic}
              courseId={course.id}
              onComplete={() => setView('content')}
            />
          ) : (
            <CodingLabPanel topic={topic} />
          )}
        </div>
      </div>
    </div>
  )
}
