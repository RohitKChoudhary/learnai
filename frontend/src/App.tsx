import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from '@/store/authStore'
import Navbar from '@/components/layout/Navbar'
import Landing from '@/pages/Landing'
import Auth from '@/pages/Auth'
import Dashboard from '@/pages/Dashboard'
import CourseView from '@/pages/CourseView'
import DocComprehension from '@/pages/DocComprehension'
import VideoComprehension from '@/pages/VideoComprehension'
import Settings from '@/pages/Settings'

const qc = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
})

function ProtectedLayout() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated())
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  )
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated())
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<PublicRoute><Auth mode="login" /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Auth mode="register" /></PublicRoute>} />

          {/* Protected */}
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/course/:courseId" element={<CourseView />} />
            <Route path="/doc" element={<DocComprehension />} />
            <Route path="/video" element={<VideoComprehension />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#111118',
            color: '#e2e2f0',
            border: '1px solid #1e1e2e',
            borderRadius: '12px',
            fontSize: '13px',
          },
        }}
      />
    </QueryClientProvider>
  )
}
