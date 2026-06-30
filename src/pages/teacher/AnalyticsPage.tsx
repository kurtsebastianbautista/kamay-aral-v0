import { BarChart2 } from 'lucide-react'

export default function TeacherAnalyticsPage() {
  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div>
        <h1 className="page-title">Analytics</h1>
        <p className="page-subtitle">Class performance overview.</p>
      </div>

      <div className="card flex flex-col items-center py-16 text-center">
        <BarChart2 size={48} className="text-gray-200 mb-3" />
        <p className="text-sm font-medium text-gray-500">No data yet</p>
        <p className="text-xs text-gray-400 mt-1 max-w-xs">
          Analytics will appear here once your students start completing modules and quizzes.
        </p>
      </div>
    </div>
  )
}
