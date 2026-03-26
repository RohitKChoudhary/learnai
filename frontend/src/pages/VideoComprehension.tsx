import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { Youtube, Send, Loader2, Bot, User, X } from 'lucide-react'
import { comprehensionApi } from '@/lib/api'
import toast from 'react-hot-toast'

interface Message { role: 'user' | 'ai'; text: string }

export default function VideoComprehension() {
  const [url, setUrl] = useState('')
  const [transcript, setTranscript] = useState('')
  const [title, setTitle] = useState('')
  const [msgs, setMsgs] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const extractMutation = useMutation({
    mutationFn: () => comprehensionApi.extractVideo(url),
    onSuccess: (data) => {
      setTranscript(data.transcript)
      setTitle(data.title || url)
      toast.success('Transcript extracted!')
    },
    onError: (err: any) => toast.error(err.response?.data?.detail || 'Failed to extract transcript'),
  })

  const askMutation = useMutation({
    mutationFn: (q: string) => comprehensionApi.askVideo(q, transcript),
    onSuccess: (data) => {
      setMsgs(m => [...m, { role: 'ai', text: data.answer }])
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    },
    onError: () => toast.error('Failed to get answer'),
  })

  const ask = () => {
    if (!input.trim() || !transcript) return
    const q = input.trim()
    setInput('')
    setMsgs(m => [...m, { role: 'user', text: q }])
    askMutation.mutate(q)
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 flex flex-col h-[calc(100vh-64px)]">
      <div className="mb-6 shrink-0">
        <h1 className="font-display font-bold text-2xl text-white mb-1">Video Comprehension</h1>
        <p className="text-muted text-sm">Paste a YouTube URL, extract real captions, then ask anything.</p>
      </div>

      {!transcript ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-full max-w-lg">
            <div className="w-16 h-16 rounded-2xl bg-danger/10 flex items-center justify-center mx-auto mb-6">
              <Youtube size={28} className="text-danger" />
            </div>
            <p className="text-center text-white font-semibold mb-6">Paste a YouTube URL to get started</p>
            <div className="flex gap-2">
              <input
                className="input flex-1"
                placeholder="https://youtube.com/watch?v=..."
                value={url}
                onChange={e => setUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && extractMutation.mutate()}
              />
              <button
                onClick={() => extractMutation.mutate()}
                disabled={!url.trim() || extractMutation.isPending}
                className="btn-primary px-5 disabled:opacity-50"
              >
                {extractMutation.isPending
                  ? <Loader2 size={15} className="animate-spin" />
                  : 'Extract'}
              </button>
            </div>
            {extractMutation.isPending && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-muted text-sm mt-4"
              >
                Fetching real captions from YouTube…
              </motion.p>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Video indicator */}
          <div className="card p-3 mb-4 flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-danger/10 flex items-center justify-center">
              <Youtube size={15} className="text-danger" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{title || url}</p>
              <p className="text-xs text-muted">{transcript.split('\n').length} caption lines extracted</p>
            </div>
            <button
              onClick={() => { setTranscript(''); setTitle(''); setMsgs([]); setUrl('') }}
              className="btn-ghost p-1.5 text-muted hover:text-danger"
            >
              <X size={14} />
            </button>
          </div>

          {/* Chat */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {msgs.length === 0 && (
              <div className="text-center py-12">
                <Bot size={32} className="text-muted mx-auto mb-3" />
                <p className="text-muted text-sm">Ask anything about the video</p>
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  {['Summarise this video', 'What are the key points?', 'Explain the main concept'].map(s => (
                    <button key={s} onClick={() => { setInput(s) }}
                      className="text-xs px-3 py-1.5 rounded-full border border-border text-muted hover:text-white hover:border-accent/30 transition-colors">
                      {s}
                    </button>
                  ))}
                </div>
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
                      <span key={d} className="w-1.5 h-1.5 bg-muted rounded-full animate-pulse2"
                        style={{ animationDelay: `${d}s` }} />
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
              placeholder="Ask something about the video…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && ask()}
            />
            <button
              onClick={ask}
              disabled={!input.trim() || askMutation.isPending}
              className="btn-primary px-4 py-2.5 rounded-xl disabled:opacity-50"
            >
              {askMutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
