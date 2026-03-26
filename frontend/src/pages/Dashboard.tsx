import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, BookOpen, Zap, Trash2, Code2, Calendar, Layers, ArrowRight, Loader2 } from 'lucide-react'
import { courseApi } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { formatDistanceToNow } from '@/lib/utils'
import toast from 'react-hot-toast'
import CreateCourseModal from '@/components/course/CreateCourseModal'

export default function Dashboard() {
  const user = useAuthStore(s => s.user)
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['courses'],
    queryFn: () => courseApi.list(),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => courseApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['courses'] })
      toast.success('Course deleted')
    },
  })

  const full = courses.filter((c: any) => c.course_type === 'FULL')
  const oneshot = courses.filter((c: any) => c.course_type === 'ONESHOT')

  const CourseCard = ({ course }: { course: any }) => (
    <motion.div whileHover={{ y: -2 }} className="card group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
            {course.is_coding ? <Code2 size={18} className="text-accent" /> : <BookOpen size={18} className="text-accent" />}
          </div>
          <div className="flex items-center gap-2">
            <span className={`badge ${course.course_type === 'FULL'
              ? 'bg-accent/10 text-accent'
              : 'bg-success/10 text-success'}`}>
              {course.course_type === 'FULL' ? 'Full' : 'OneShot'}
            </span>
            <button
              onClick={(e) => { e.preventDefault(); deleteMutation.mutate(course.id) }}
              className="opacity-0 group-hover:opacity-100 text-muted hover:text-danger transition-all p-1"
            >
              {deleteMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
            </button>
          </div>
        </div>
        <h3 className="font-semibold text-white leading-tight mb-3 line-clamp-2">{course.title}</h3>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="flex items-center gap-1"><Layers size={11} /> {course.topic_count} chapters</span>
          <span className="flex items-center gap-1"><Calendar size={11} /> {formatDistanceToNow(course.created_at)}</span>
        </div>
        <Link to={`/course/${course.id}`}
          className="mt-4 flex items-center gap-1 text-xs text-accent hover:gap-2 transition-all">
          Continue <ArrowRight size={12} />
        </Link>
      </div>
    </motion.div>
  )

  const Empty = ({ type }: { type: string }) => (
    <div className="col-span-full card p-16 text-center">
      <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
        {type === 'FULL' ? <BookOpen size={22} className="text-accent" /> : <Zap size={22} className="text-accent" />}
      </div>
      <h3 className="font-semibold text-white mb-1">
        {type === 'FULL' ? 'No full courses yet' : 'No OneShot sessions yet'}
      </h3>
      <p className="text-muted text-sm mb-5">
        {type === 'FULL' ? 'Upload a syllabus to generate a structured course.' : 'Create a focused crash course on any topic.'}
      </p>
      <button onClick={() => setShowCreate(true)} className="btn-primary mx-auto text-sm py-2 px-5">
        <Plus size={14} /> Create
      </button>
    </div>
  )

  const Skeleton = () => (
    <div className="card p-5">
      <div className="w-9 h-9 skeleton rounded-xl mb-4" />
      <div className="h-4 skeleton w-3/4 mb-2" />
      <div className="h-3 skeleton w-1/2" />
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-10">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">
            Hey, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-muted mt-1">Pick up where you left off or start something new.</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={16} /> New course
        </button>
      </div>

      {/* Full Courses */}
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen size={16} className="text-accent" />
          <h2 className="font-semibold text-white">Full Courses</h2>
          <span className="badge bg-accent/10 text-accent">{full.length}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {isLoading
            ? [1, 2, 3].map(i => <Skeleton key={i} />)
            : full.length === 0
            ? <Empty type="FULL" />
            : full.map((c: any) => <CourseCard key={c.id} course={c} />)}
        </div>
      </section>

      {/* OneShot */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Zap size={16} className="text-success" />
          <h2 className="font-semibold text-white">OneShot Sessions</h2>
          <span className="badge bg-success/10 text-success">{oneshot.length}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {isLoading
            ? [1, 2].map(i => <Skeleton key={i} />)
            : oneshot.length === 0
            ? <Empty type="ONESHOT" />
            : oneshot.map((c: any) => <CourseCard key={c.id} course={c} />)}
        </div>
      </section>

      {showCreate && <CreateCourseModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
