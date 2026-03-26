import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Brain, Code2, FileSearch, Zap, BookOpen, Youtube, ChevronRight } from 'lucide-react'

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
})

const FEATURES = [
  {
    icon: Brain,
    label: 'Adaptive Quizzing',
    desc: 'Two question pools — Hard and Intermediate. Your score decides the tier. No coddling.',
    color: '#6c63ff',
  },
  {
    icon: Code2,
    label: 'Coding Labs',
    desc: 'For programming subjects: live code editor, syntax examples, and auto-graded practice problems.',
    color: '#22c55e',
  },
  {
    icon: FileSearch,
    label: 'Doc Comprehension',
    desc: 'Upload any PDF or DOCX and chat with it. Grounded answers from your exact content.',
    color: '#f59e0b',
  },
  {
    icon: Youtube,
    label: 'Video → Course',
    desc: 'Paste a YouTube URL. Real captions extracted, then you can ask anything about the video.',
    color: '#ef4444',
  },
  {
    icon: Zap,
    label: 'Instant Generation',
    desc: 'Drop your syllabus file. Full structured course with 5 chapters ready in under 90 seconds.',
    color: '#a78bfa',
  },
  {
    icon: BookOpen,
    label: 'OneShot Mode',
    desc: 'Need to revise fast? OneShot generates a compact 4-topic crash course from your syllabus.',
    color: '#38bdf8',
  },
]

const STEPS = [
  { n: '01', title: 'Upload your syllabus', desc: 'PDF, DOCX, or plain text — any format works.' },
  { n: '02', title: 'AI builds your course', desc: 'Chapters, summaries, quiz banks, coding labs — all generated.' },
  { n: '03', title: 'Learn adaptively', desc: 'Take quizzes. Your difficulty adjusts to your actual performance.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg text-white overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-border/40 bg-bg/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-display font-bold text-xl tracking-tight">
            Learn<span className="text-accent">AI</span>
          </span>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">
              Get started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-36 pb-28 px-6">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-accent/8 rounded-full blur-[120px]" />
          <div className="absolute top-20 right-0 w-[400px] h-[400px] bg-purple-600/5 rounded-full blur-[100px]" />
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium mb-8">
            <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse2" />
            AI-powered adaptive learning
          </motion.div>

          <motion.h1 {...fadeUp(0.08)} className="font-display font-extrabold text-5xl md:text-7xl leading-[1.05] tracking-tight mb-6">
            Turn any syllabus into<br />
            <span className="relative">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-violet-400 to-purple-500">
                a full course.
              </span>
            </span>
          </motion.h1>

          <motion.p {...fadeUp(0.15)} className="text-muted text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
            Upload your syllabus. LearnAI generates structured chapters, adaptive quizzes,
            coding labs, and summaries — personalised to how you're actually performing.
          </motion.p>

          <motion.div {...fadeUp(0.22)} className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register"
              className="btn-primary text-base px-7 py-3 rounded-xl shadow-lg shadow-accent/20 hover:-translate-y-0.5 transition-transform">
              Start for free <ArrowRight size={16} />
            </Link>
            <Link to="/login"
              className="flex items-center gap-2 text-muted hover:text-white text-sm transition-colors px-5 py-3">
              Already have an account <ChevronRight size={14} />
            </Link>
          </motion.div>

          {/* Fake dashboard preview */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-20 relative"
          >
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-accent/20 to-transparent" />
            <div className="relative card overflow-hidden">
              {/* Fake browser bar */}
              <div className="bg-surface border-b border-border px-4 py-3 flex items-center gap-3">
                <div className="flex gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-danger/60" />
                  <span className="w-3 h-3 rounded-full bg-warning/60" />
                  <span className="w-3 h-3 rounded-full bg-success/60" />
                </div>
                <div className="flex-1 bg-border/40 rounded-md h-6 max-w-xs mx-auto flex items-center justify-center">
                  <span className="text-muted text-xs">learnai.app/dashboard</span>
                </div>
              </div>
              {/* Fake dashboard content */}
              <div className="p-6 flex gap-6">
                {/* Sidebar */}
                <div className="w-48 shrink-0 space-y-2">
                  {['Dashboard', 'My Courses', 'Doc Chat', 'Video'].map((item, i) => (
                    <div key={item} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${i === 1 ? 'bg-accent/15 text-accent' : 'text-muted'}`}>
                      <span className="w-4 h-4 rounded bg-current opacity-40" />
                      {item}
                    </div>
                  ))}
                </div>
                {/* Main */}
                <div className="flex-1 space-y-4 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="h-5 w-32 skeleton" />
                      <div className="h-3 w-48 skeleton mt-1.5" />
                    </div>
                    <div className="h-8 w-28 bg-accent/20 rounded-lg skeleton" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { title: 'Data Structures & Algorithms', topics: 5, pct: 60 },
                      { title: 'Machine Learning Fundamentals', topics: 5, pct: 20 },
                      { title: 'Computer Networks', topics: 4, pct: 100 },
                    ].map(c => (
                      <div key={c.title} className="bg-bg border border-border rounded-xl p-3">
                        <div className="w-7 h-7 rounded-lg bg-accent/15 mb-2" />
                        <p className="text-xs font-medium text-white leading-tight line-clamp-2">{c.title}</p>
                        <div className="mt-2 h-1.5 bg-border rounded-full overflow-hidden">
                          <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${c.pct}%` }} />
                        </div>
                        <p className="text-muted text-xs mt-1">{c.pct}% complete</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-accent text-sm font-medium tracking-widest uppercase mb-3">Features</p>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-white">Everything in one place</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="card p-6 group hover:border-white/10 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${f.color}18` }}>
                  <f.icon size={20} style={{ color: f.color }} />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.label}</h3>
                <p className="text-muted text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 border-t border-border">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-accent text-sm font-medium tracking-widest uppercase mb-3">Process</p>
            <h2 className="font-display font-bold text-4xl text-white">How it works</h2>
          </div>
          <div className="space-y-6">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="flex items-start gap-6 card p-6"
              >
                <span className="font-display font-bold text-4xl text-border shrink-0 select-none">{s.n}</span>
                <div>
                  <h3 className="font-semibold text-white text-lg mb-1">{s.title}</h3>
                  <p className="text-muted">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 border-t border-border">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-display font-bold text-4xl md:text-5xl text-white mb-6">
            Ready to actually learn?
          </h2>
          <p className="text-muted text-lg mb-10">
            Stop scrolling through static slides. Upload your syllabus and get a course that adapts to you.
          </p>
          <Link to="/register"
            className="btn-primary text-base px-8 py-3.5 rounded-xl shadow-xl shadow-accent/20 inline-flex hover:-translate-y-0.5 transition-transform">
            Create your first course <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8 px-6 text-center text-muted text-sm">
        <span className="font-display font-bold text-white">Learn<span className="text-accent">AI</span></span>
        <span className="mx-2">·</span>
        Built for students who want to actually learn.
      </footer>
    </div>
  )
}
