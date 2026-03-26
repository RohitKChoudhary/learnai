import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'

interface AuthProps { mode: 'login' | 'register' }

export default function Auth({ mode }: AuthProps) {
  const nav = useNavigate()
  const setAuth = useAuthStore(s => s.setAuth)
  const [show, setShow] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', full_name: '' })

  const mutation = useMutation({
    mutationFn: () =>
      mode === 'login'
        ? authApi.login({ email: form.email, password: form.password })
        : authApi.register(form),
    onSuccess: (data) => {
      setAuth(data.user, data.access_token)
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!')
      nav('/dashboard')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || 'Something went wrong')
    },
  })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4 relative overflow-hidden">
      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/6 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <Link to="/" className="block text-center mb-8">
          <span className="font-display font-bold text-2xl">
            Learn<span className="text-accent">AI</span>
          </span>
        </Link>

        <div className="card p-8">
          <h1 className="font-display font-bold text-2xl text-white mb-1">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </h1>
          <p className="text-muted text-sm mb-7">
            {mode === 'login'
              ? "Welcome back. Let's continue learning."
              : 'Start building AI-powered courses from your syllabus.'}
          </p>

          <div className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-xs text-muted font-medium block mb-1.5">Full name</label>
                <input
                  className="input"
                  placeholder="Your name"
                  value={form.full_name}
                  onChange={e => set('full_name', e.target.value)}
                />
              </div>
            )}
            <div>
              <label className="text-xs text-muted font-medium block mb-1.5">Email</label>
              <input
                className="input"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-muted font-medium block mb-1.5">Password</label>
              <div className="relative">
                <input
                  className="input pr-10"
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && mutation.mutate()}
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="btn-primary w-full justify-center mt-6 py-3"
          >
            {mutation.isPending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                {mode === 'login' ? 'Sign in' : 'Create account'}
                <ArrowRight size={16} />
              </>
            )}
          </button>

          <p className="text-center text-sm text-muted mt-5">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <Link
              to={mode === 'login' ? '/register' : '/login'}
              className="text-accent hover:underline"
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
