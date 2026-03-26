import { useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Globe, LogOut, User } from 'lucide-react'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Settings() {
  const { user, setAuth, logout } = useAuthStore()
  const nav = useNavigate()
  const qc = useQueryClient()

  const langMutation = useMutation({
    mutationFn: (lang: string) => authApi.updateLanguage(lang),
    onSuccess: (data) => {
      setAuth(data, localStorage.getItem('token')!)
      qc.invalidateQueries()
      toast.success('Language updated!')
    },
    onError: () => toast.error('Failed to update'),
  })

  const handleLogout = () => {
    logout()
    nav('/')
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="font-display font-bold text-2xl text-white mb-8">Settings</h1>

      {/* Profile */}
      <div className="card p-6 mb-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-accent/15 flex items-center justify-center">
            <User size={22} className="text-accent" />
          </div>
          <div>
            <p className="font-semibold text-white">{user?.full_name}</p>
            <p className="text-muted text-sm">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Language */}
      <div className="card p-6 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <Globe size={16} className="text-accent" />
          <h2 className="font-semibold text-white">Explanation Language</h2>
        </div>
        <p className="text-muted text-sm mb-4">
          Choose how LearnAI explains concepts. Hinglish keeps technical terms in English
          but explains logic in Hindi–English mix — better for Indian students.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {(['english', 'hinglish'] as const).map(lang => (
            <button
              key={lang}
              onClick={() => langMutation.mutate(lang)}
              className={`p-4 rounded-xl border text-left transition-all ${user?.language === lang
                ? 'border-accent bg-accent/10'
                : 'border-border hover:border-white/20'}`}
            >
              <p className={`font-semibold text-sm capitalize ${user?.language === lang ? 'text-white' : 'text-muted'}`}>
                {lang === 'english' ? '🇬🇧 English' : '🇮🇳 Hinglish'}
              </p>
              <p className="text-xs text-muted mt-0.5">
                {lang === 'english' ? 'Clear academic English' : 'Hindi–English explanations'}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full card p-4 flex items-center gap-3 text-danger hover:border-danger/30 transition-colors"
      >
        <LogOut size={16} />
        <span className="font-medium text-sm">Sign out</span>
      </button>
    </div>
  )
}
