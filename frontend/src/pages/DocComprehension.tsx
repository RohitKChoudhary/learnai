import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { Upload, Send, Loader2, FileText, Bot, User, X, CheckCircle2 } from 'lucide-react'
import { comprehensionApi } from '@/lib/api'
import toast from 'react-hot-toast'

interface Message { role: 'user' | 'ai'; text: string }

export default function DocComprehension() {
  const [docText, setDocText] = useState('')
  const [filename, setFilename] = useState('')
  const [msgs, setMsgs] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const uploadMutation = useMutation({
    mutationFn: (file: File) => comprehensionApi.uploadDoc(file),
    onSuccess: (data) => {
      setDocText(data.text)
      setFilename(data.filename)
      toast.success('Document loaded!')
    },
    onError: () => toast.error('Failed to parse document'),
  })

  const askMutation = useMutation({
    mutationFn: (q: string) => comprehensionApi.askDoc(q, docText),
    onSuccess: (data) => {
      setMsgs(m => [...m, { role: 'ai', text: data.answer }])
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    },
    onError: () => toast.error('Failed to get answer'),
  })

  const ask = () => {
    if (!input.trim() || !docText) return
    const q = input.trim()
    setInput('')
    setMsgs(m => [...m, { role: 'user', text: q }])
    askMutation.mutate(q)
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 flex flex-col h-[calc(100vh-64px)]">
      <div className="mb-6 shrink-0">
        <h1 className="font-display font-bold text-2xl text-white mb-1">Document Chat</h1>
        <p className="text-muted text-sm">Upload a PDF or DOCX and ask anything about it.</p>
      </div>

      {!docText ? (
        <div
          onClick={() => fileRef.current?.click()}
          className="flex-1 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-accent/40 transition-colors group"
        >
          {uploadMutation.isPending ? (
            <Loader2 size={28} className="animate-spin text-accent" />
          ) : (
            <>
              <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/15 transition-colors">
                <Upload size={24} className="text-accent" />
              </div>
              <p className="font-semibold text-white">Drop your document here</p>
              <p className="text-muted text-sm mt-1">PDF or DOCX · click to browse</p>
            </>
          )}
          <input ref={fileRef} type="file" accept=".pdf,.docx" hidden
            onChange={e => { const f = e.target.files?.[0]; if (f) uploadMutation.mutate(f) }} />
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Doc loaded indicator */}
          <div className="card p-3 mb-4 flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
              <FileText size={15} className="text-success" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{filename}</p>
              <p className="text-xs text-muted">{docText.length.toLocaleString()} characters extracted</p>
            </div>
            <button onClick={() => { setDocText(''); setFilename(''); setMsgs([]) }}
              className="btn-ghost p-1.5 text-muted hover:text-danger">
              <X size={14} />
            </button>
          </div>

          {/* Chat */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {msgs.length === 0 && (
              <div className="text-center py-12">
                <Bot size={32} className="text-muted mx-auto mb-3" />
                <p className="text-muted text-sm">Ask anything about your document</p>
              </div>
            )}
            {msgs.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'ai' && (
                  <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot size={14} className="text-accent" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                  ${m.role === 'user'
                    ? 'bg-accent/15 text-white rounded-tr-sm'
                    : 'card text-muted rounded-tl-sm'}`}>
                  {m.text}
                </div>
                {m.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <User size={14} className="text-white" />
                  </div>
                )}
              </motion.div>
            ))}
            {askMutation.isPending && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center">
                  <Bot size={14} className="text-accent" />
                </div>
                <div className="card px-4 py-3 rounded-tl-sm">
                  <div className="flex gap-1">
                    {[0, 0.15, 0.3].map(d => (
                      <span key={d} className="w-1.5 h-1.5 bg-muted rounded-full animate-pulse2" style={{ animationDelay: `${d}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2 shrink-0">
            <input
              className="input flex-1"
              placeholder="Ask something about your document…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && ask()}
            />
            <button onClick={ask} disabled={!input.trim() || askMutation.isPending}
              className="btn-primary px-4 py-2.5 rounded-xl disabled:opacity-50">
              {askMutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
