import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Loader2, CheckCircle2, XCircle, Lightbulb, BookOpen, Code2, TestTube } from 'lucide-react'
import Editor from '@monaco-editor/react'
import { codingApi } from '@/lib/api'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const LANG_MONACO: Record<string, string> = {
  python: 'python', java: 'java', cpp: 'cpp', javascript: 'javascript', c: 'c',
}

interface Props { topic: { id: string; title: string; coding_lab?: any } }

export default function CodingLabPanel({ topic }: Props) {
  const [tab, setTab] = useState<'concept' | 'syntax' | 'practice'>('concept')
  const [activeProblem, setActiveProblem] = useState(0)
  const [code, setCode] = useState<string | undefined>()
  const [output, setOutput] = useState<any>(null)
  const [showHint, setShowHint] = useState(false)

  const { data: lab, isLoading } = useQuery({
    queryKey: ['lab', topic.id],
    queryFn: () => codingApi.getLab(topic.id),
    onSuccess: (data) => {
      if (!code) setCode(data.starter_code)
    },
    enabled: !!topic.id,
  })

  // FIXED: Added missing closing braces and logic for the mutation
  const runMutation = useMutation({
    mutationFn: () => {
      const currentProblem = lab?.practice_problems?.[activeProblem]
      const rawInput = currentProblem?.test_cases?.[0]?.input || ''
      // Convert comma-separated test inputs to newlines for Scanner/input()
      const stdin = rawInput.replace(/,\s*/g, '\n')
      return codingApi.execute(lab.language, code || '', stdin)
    },
    onSuccess: (data) => setOutput(data),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={22} className="animate-spin text-accent" />
    </div>
  )

  if (!lab) return (
    <div className="flex items-center justify-center h-64 text-muted text-sm">
      No coding lab available for this chapter.
    </div>
  )

  const TABS = [
    { id: 'concept', label: 'Concept', icon: BookOpen },
    { id: 'syntax', label: 'Syntax Example', icon: Code2 },
    { id: 'practice', label: 'Practice', icon: TestTube },
  ]

  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex items-center gap-1 px-4 pt-4 pb-0 shrink-0">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-medium transition-colors border-b-2
              ${tab === t.id ? 'border-accent text-white' : 'border-transparent text-muted hover:text-white'}`}
          >
            <t.icon size={12} /> {t.label}
          </button>
        ))}
        <span className="ml-auto badge bg-success/10 text-success text-xs">
          {lab.language.toUpperCase()}
        </span>
      </div>

      <div className="flex-1 flex overflow-hidden border-t border-border">
        {/* Left panel */}
        <div className="w-1/2 overflow-y-auto p-5 border-r border-border">
          {tab === 'concept' && (
            <div className="prose-learnai">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{lab.concept_md}</ReactMarkdown>
              
              {lab.examples?.length > 0 && (
                <div className="mt-6 space-y-4">
                  <p className="text-xs text-muted font-medium uppercase tracking-wide">Examples</p>
                  {lab.examples.map((ex: any, i: number) => (
                    <div key={i} className="card p-4 bg-bg border border-border/40 shadow-sm">
                      <p className="text-xs font-semibold text-accent mb-2">{ex.title}</p>
                      <pre className="text-xs font-mono text-muted whitespace-pre-wrap bg-surface/50 p-2 rounded">
                        {ex.code}
                      </pre>
                      <p className="text-xs text-muted mt-2 italic">{ex.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'syntax' && (
            <div className="prose-learnai">
              <p className="text-muted text-xs mb-3 font-medium uppercase tracking-wide">Syntax Example</p>
              <pre className="!mt-0">
                <code className={`language-${lab.language}`}>{lab.syntax_code}</code>
              </pre>
            </div>
          )}

          {tab === 'practice' && (
            <div className="space-y-4">
              {lab.practice_problems?.length > 0 && (
                <>
                  <div className="flex gap-2 flex-wrap">
                    {lab.practice_problems.map((p: any, i: number) => (
                      <button
                        key={i}
                        onClick={() => {
                          setActiveProblem(i)
                          setCode(p.starter_code)
                          setOutput(null)
                          setShowHint(false)
                        }}
                        className={`badge cursor-pointer transition-colors text-xs px-3 py-1.5 border ${
                          activeProblem === i 
                            ? 'bg-accent/20 border-accent/40 text-accent' 
                            : 'bg-border/50 border-transparent text-muted hover:text-white'
                        }`}
                      >
                        Problem {i + 1}
                      </button>
                    ))}
                  </div>

                  <div className="card p-4 bg-bg text-sm text-muted leading-relaxed border border-border/40">
                    <p className="font-semibold text-white mb-1">
                      {lab.practice_problems[activeProblem]?.title}
                    </p>
                    {lab.practice_problems[activeProblem]?.description}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-muted font-medium uppercase tracking-wide">Test Cases</p>
                   {lab.practice_problems[activeProblem]?.test_cases?.map((tc: any, i: number) => (
                      <div key={i} className="card p-3 bg-bg text-xs font-mono space-y-1">
                        <div>
                          <span className="text-muted">Input: </span>
                          <span className="text-white">{tc.input}</span>
                        </div>
                        <div>
                          <span className="text-muted">Expected: </span>
                          <span className="text-success">{tc.expected}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={() => setShowHint(!showHint)} 
                    className="btn-ghost text-xs border border-border"
                  >
                    <Lightbulb size={13} /> {showHint ? 'Hide hint' : 'Show hint'}
                  </button>

                  <AnimatePresence>
                    {showHint && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="card p-3 bg-warning/5 border-warning/20 text-warning text-sm overflow-hidden"
                      >
                        💡 {lab.practice_problems[activeProblem]?.hint}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right panel: editor + output */}
        <div className="w-1/2 flex flex-col">
          <div className="flex-1 min-h-0">
            <Editor
              height="100%"
              language={LANG_MONACO[lab.language] || 'python'}
              value={code ?? lab.starter_code}
              onChange={(v) => setCode(v || '')}
              theme="vs-dark"
              options={{
                fontSize: 13,
                fontFamily: 'JetBrains Mono, monospace',
                minimap: { enabled: false },
                padding: { top: 12 },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                wordWrap: 'on',
              }}
            />
          </div>

          <div className="border-t border-border px-3 py-2 flex items-center gap-3 bg-surface shrink-0">
            <button
              onClick={() => runMutation.mutate()}
              disabled={runMutation.isPending}
              className="btn-primary text-xs py-1.5 px-4"
            >
              {runMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : <><Play size={13} /> Run</>}
            </button>
            <button
              onClick={() => setCode(tab === 'practice' ? lab.practice_problems[activeProblem]?.starter_code : lab.starter_code)}
              className="btn-ghost text-xs py-1.5"
            >
              Reset
            </button>
            {output && (
              <span className={`ml-auto text-xs flex items-center gap-1 ${output.status === 'Accepted' ? 'text-success' : 'text-danger'}`}>
                {output.status === 'Accepted' ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                {output.status}
              </span>
            )}
          </div>

          {output && (
            <div className="border-t border-border bg-bg max-h-32 overflow-y-auto shrink-0">
              <pre className="px-4 py-3 text-xs font-mono text-muted whitespace-pre-wrap">
                {output.stdout || output.stderr || 'No output'}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}