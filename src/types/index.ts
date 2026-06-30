export type UserRole = 'student' | 'teacher' | 'admin'

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  school_id: string | null
  email: string
  must_change_credentials: boolean
  created_at: string
}

export interface TeacherProfile {
  id: string
  school_name: string | null
  verification_code_used: string | null
}

export interface StudentProfile {
  id: string
  teacher_id: string | null
}

export interface VerificationCode {
  id: string
  code: string
  created_by: string | null
  used_by: string | null
  is_used: boolean
  created_at: string
}

export interface Module {
  id: string
  title: string
  description: string | null
  order_index: number
  cover_image: string | null
  created_at: string
}

export interface Submodule {
  id: string
  module_id: string
  title: string
  type: 'learning' | 'assessment'
  order_index: number
}

export interface LearningPage {
  id: string
  submodule_id: string
  word_en: string
  image_path: string | null
  video_path: string | null
  order_index: number
}

export interface ModuleWithAccess extends Module {
  isAvailable: boolean
}

export interface ModuleProgress {
  student_id: string
  module_id: string
  percent_complete: number
  quiz_score: number | null
  quiz_total: number | null
  completed: boolean
}

export interface Badge {
  id: string
  name: string
  description: string | null
  icon_path: string | null
  criteria_type: 'module_complete' | 'all_modules_complete' | 'quiz_perfect' | 'first_login'
  criteria_value: number | null
}

export interface StudentBadge {
  student_id: string
  badge_id: string
  earned_at: string
  badge?: Badge
}
