import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle, Brain, ArrowRight, Loader2, LifeBuoy, Trophy, TrendingDown, TrendingUp } from 'lucide-react'
import { quizApi } from '@/lib/api'
import toast from 'react-hot-toast'

interface Props {
  topic: { id: string; title: string; content: string }
  courseId: string
  onComplete: () => void
}

export default function ChapterQuiz({ topic, courseId, onComplete }: Props) {
  const qc = useQueryClient()
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState<any>(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [stuckText, setStuckText] = useState('')

  const { data: quiz, isLoading } = useQuery({
    queryKey: ['quiz-batch', topic.id],
    queryFn: () => quizApi.getBatch(topic.id),
  })

  const submitMutation = useMutation({
    mutationFn: () => {
      const answerList = Object.entries(answers).map(([question_id, answer]) => ({ question_id, answer }))
      return quizApi.submit(topic.id, answerList)
    },
    onSuccess: (data) => {
      setSubmitted(data)
      qc.invalidateQueries({ queryKey: ['progress', courseId] })
    },
    onError: () => toast.error('Failed to submit quiz'),
  })

  const stuckMutation = useMutation({
    mutationFn: () => {
      const history = submitted?.results || []
      return quizApi.getStuckExplanation(topic.id, history)
    },
    onSuccess: (data) => setStuckText(data.explanation),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={24} className="animate-spin text-accent" />
    </div>
  )

  const questions = quiz?.questions || []
  const q = questions[currentQ]
  const allAnswered = questions.length > 0 && questions.every((q: any) => answers[q.id])

  if (submitted) {
    const { score, total, percentage, next_pool, results, message } = submitted
    const promoted = next_pool === 'hard' && quiz?.current_pool !== 'hard'
    const demoted = next_pool === 'intermediate'

    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto px-6 py-10"
      >
        {/* Score card */}
        <div className="card p-8 text-center mb-6">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4
            ${percentage >= 80 ? 'bg-success/10' : percentage >= 60 ? 'bg-warning/10' : 'bg-danger/10'}`}>
            <Trophy size={28} className={percentage >= 80 ? 'text-success' : percentage >= 60 ? 'text-warning' : 'text-danger'} />
          </div>
          <div className="font-display font-bold text-5xl text-white mb-1">{Math.round(percentage)}%</div>
          <p className="text-muted mb-3">{score} / {total} correct</p>
          <p className="text-sm font-medium text-white">{message}</p>

          {/* Pool change indicator */}
          <div className={`inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full text-sm font-medium
            ${promoted ? 'bg-success/10 text-success' : demoted ? 'bg-warning/10 text-warning' : 'bg-accent/10 text-accent'}`}>
            {promoted ? <TrendingUp size={14} /> : demoted ? <TrendingDown size={14} /> : <Brain size={14} />}
            Pool: <strong>{next_pool === 'hard' ? 'Hard' : 'Intermediate'}</strong>
          </div>
        </div>

        {/* Results breakdown */}
        <div className="space-y-3 mb-6">
          {results.map((r: any, i: number) => (
            <div key={r.question_id} className={`card p-4 border ${r.correct ? 'border-success/20' : 'border-danger/20'}`}>
              <div className="flex items-start gap-3">
                {r.correct
                  ? <CheckCircle2 size={16} className="text-success shrink-0 mt-0.5" />
                  : <XCircle size={16} className="text-danger shrink-0 mt-0.5" />}
                <div className="min-w-0">
                  <p className="text-sm text-white font-medium mb-1">{r.question}</p>
                  {!r.correct && (
                    <p className="text-xs text-muted">
                      Your answer: <span className="text-danger">{r.your_answer}</span>
                      {' · '}Correct: <span className="text-success">{r.correct_answer}</span>
                    </p>
                  )}
                  <p className="text-xs text-muted mt-1 leading-relaxed">{r.explanation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stuck button */}
        <div className="mb-6">
          <button
            onClick={() => stuckMutation.mutate()}
            disabled={stuckMutation.isPending}
            className="btn-ghost w-full justify-center border border-border py-2.5"
          >
            {stuckMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <LifeBuoy size={14} />}
            I'm still confused — explain this chapter
          </button>
          {stuckText && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-4 mt-3 border-accent/20 bg-accent/5 text-sm text-muted leading-relaxed"
            >
              {stuckText}
            </motion.div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              setAnswers({})
              setSubmitted(null)
              setCurrentQ(0)
              qc.invalidateQueries({ queryKey: ['quiz-batch', topic.id] })
            }}
            className="btn-ghost flex-1 justify-center border border-border py-2.5"
          >
            Retake
          </button>
          <button onClick={onComplete} className="btn-primary flex-1 justify-center">
            Continue <ArrowRight size={15} />
          </button>
        </div>
      </motion.div>
    )
  }

  if (!q) return (
    <div className="flex items-center justify-center h-64 text-muted">
      No questions available for this chapter yet.
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-muted text-xs mb-0.5">Question {currentQ + 1} of {questions.length}</p>
          <h2 className="font-display font-bold text-xl text-white">{topic.title}</h2>
        </div>
        <span className={`badge ${quiz?.current_pool === 'hard' ? 'bg-danger/10 text-danger' : 'bg-warning/10 text-warning'}`}>
          <Brain size={11} />
          {quiz?.current_pool === 'hard' ? 'Hard' : 'Intermediate'}
        </span>
      </div>

      {/* Progress dots */}
      <div className="flex gap-1.5 mb-8">
        {questions.map((_: any, i: number) => (
          <span key={i} className={`h-1 flex-1 rounded-full transition-colors
            ${i < currentQ ? 'bg-accent' : i === currentQ ? 'bg-accent/60' : answers[questions[i].id] ? 'bg-accent/40' : 'bg-border'}`} />
        ))}
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
        >
          <p className="text-white font-medium text-lg leading-relaxed mb-6">{q.question}</p>

          <div className="space-y-3">
            {q.options.map((opt: string, i: number) => {
              const letter = ['A', 'B', 'C', 'D'][i]
              const selected = answers[q.id] === letter
              return (
                <button
                  key={letter}
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: letter }))}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3
                    ${selected
                      ? 'border-accent bg-accent/10 text-white'
                      : 'border-border hover:border-white/20 text-muted hover:text-white'}`}
                >
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors
                    ${selected ? 'bg-accent text-white' : 'bg-border text-muted'}`}>
                    {letter}
                  </span>
                  <span className="text-sm leading-relaxed">{opt}</span>
                </button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-8">
        <button
          onClick={() => setCurrentQ(i => Math.max(0, i - 1))}
          disabled={currentQ === 0}
          className="btn-ghost disabled:opacity-30"
        >
          Previous
        </button>

        {currentQ < questions.length - 1 ? (
          <button
            onClick={() => setCurrentQ(i => i + 1)}
            disabled={!answers[q.id]}
            className="btn-primary disabled:opacity-50"
          >
            Next <ArrowRight size={15} />
          </button>
        ) : (
          <button
            onClick={() => submitMutation.mutate()}
            disabled={!allAnswered || submitMutation.isPending}
            className="btn-primary disabled:opacity-50"
          >
            {submitMutation.isPending
              ? <Loader2 size={15} className="animate-spin" />
              : <><CheckCircle2 size={15} /> Submit</>}
          </button>
        )}
      </div>
    </div>
  )
}
