import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { X, Upload, Loader2, BookOpen, Zap, FileText, CheckCircle2 } from 'lucide-react'
import { courseApi } from '@/lib/api'
import toast from 'react-hot-toast'

const STEPS_FULL = [
  'Analyzing syllabus…',
  'Structuring chapters…',
  'Generating content…',
  'Building quiz banks…',
  'Creating coding labs…',
  'Finalizing course…',
]

export default function CreateCourseModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const nav = useNavigate()
  const [type, setType] = useState<'FULL' | 'ONESHOT'>('FULL')
  const [file, setFile] = useState<File | null>(null)
  const [stepIdx, setStepIdx] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)

  const mutation = useMutation({
    mutationFn: () => courseApi.create(file!, type),
    onMutate: () => {
      // Animate steps
      let i = 0
      const interval = setInterval(() => {
        i++
        if (i < STEPS_FULL.length) setStepIdx(i)
        else clearInterval(interval)
      }, 4000)
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['courses'] })
      toast.success('Course generated!')
      onClose()
      nav(`/course/${data.id}`)
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || 'Generation failed')
    },
  })

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) setFile(f)
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && !mutation.isPending && onClose()}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="card w-full max-w-md p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-xl text-white">Create course</h2>
            {!mutation.isPending && (
              <button onClick={onClose} className="btn-ghost p-1.5"><X size={16} /></button>
            )}
          </div>

          {mutation.isPending ? (
            /* Loading state */
            <div className="py-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-5">
                <Loader2 size={24} className="text-accent animate-spin" />
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={stepIdx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="font-medium text-white mb-2"
                >
                  {STEPS_FULL[stepIdx]}
                </motion.p>
              </AnimatePresence>
              <p className="text-muted text-sm">This takes ~60–90 seconds. Sit tight.</p>
              <div className="flex justify-center gap-1 mt-5">
                {STEPS_FULL.map((_, i) => (
                  <span key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i <= stepIdx ? 'bg-accent' : 'bg-border'}`} />
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Type selector */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {([['FULL', 'Full Course', '5 chapters, deep content', BookOpen],
                   ['ONESHOT', 'OneShot', '4 chapters, revision-ready', Zap]] as const).map(([t, label, desc, Icon]) => (
                  <button
                    key={t}
                    onClick={() => setType(t)}
                    className={`p-4 rounded-xl border text-left transition-all ${type === t ? 'border-accent bg-accent/10' : 'border-border hover:border-white/20'}`}
                  >
                    <Icon size={18} className={type === t ? 'text-accent mb-2' : 'text-muted mb-2'} />
                    <p className={`font-semibold text-sm ${type === t ? 'text-white' : 'text-muted'}`}>{label}</p>
                    <p className="text-xs text-muted mt-0.5">{desc}</p>
                  </button>
                ))}
              </div>

              {/* File drop */}
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
                  ${file ? 'border-accent/40 bg-accent/5' : 'border-border hover:border-accent/30'}`}
              >
                {file ? (
                  <div className="flex items-center justify-center gap-3">
                    <CheckCircle2 size={20} className="text-accent" />
                    <div className="text-left">
                      <p className="font-medium text-white text-sm">{file.name}</p>
                      <p className="text-muted text-xs">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload size={24} className="text-muted mx-auto mb-2" />
                    <p className="text-white font-medium text-sm">Drop your syllabus here</p>
                    <p className="text-muted text-xs mt-1">PDF, DOCX, or TXT</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" hidden onChange={e => setFile(e.target.files?.[0] || null)} />

              <button
                onClick={() => mutation.mutate()}
                disabled={!file}
                className="btn-primary w-full justify-center mt-4 py-3"
              >
                Generate course
              </button>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
