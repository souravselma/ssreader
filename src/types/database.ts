export type UserRole = 'student' | 'admin';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  grade: string;
  school: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Chapter {
  id: string;
  subject_id: string;
  chapter_number: number;
  title: string;
  slug: string;
  summary: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  subjects?: Subject;
}

export type ResourceType = 'pdf' | 'ppt' | 'notes' | 'worksheet' | 'image' | 'other';

export interface Resource {
  id: string;
  subject_id: string;
  chapter_id: string | null;
  title: string;
  description: string;
  resource_type: ResourceType;
  storage_path: string | null;
  external_url: string | null;
  file_size_bytes: number;
  mime_type: string;
  download_count: number;
  is_published: boolean;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
  subjects?: { name: string; slug: string };
  chapters?: { title: string; chapter_number: number } | null;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: 'normal' | 'important' | 'urgent';
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  user_id: string | null;
  status: 'new' | 'read' | 'replied' | 'archived';
  admin_notes: string;
  created_at: string;
}

export interface Quiz {
  id: string;
  subject_id: string;
  chapter_id: string | null;
  title: string;
  description: string;
  time_limit_minutes: number;
  passing_score: number;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  subjects?: { name: string; slug: string };
  chapters?: { title: string; chapter_number: number } | null;
}

export interface PublicQuizQuestion {
  id: string;
  quiz_id: string;
  question_text: string;
  options: string[];
  marks: number;
  display_order: number;
}

export interface AdminQuizQuestion extends PublicQuizQuestion {
  correct_option_index: number;
  explanation: string;
  created_at: string;
}

export interface QuizReviewItem {
  question_id: string;
  question_text: string;
  options: string[];
  selected_index: number | null;
  correct_option_index: number;
  is_correct: boolean;
  explanation: string;
  marks: number;
}

export interface QuizSubmissionResult {
  attempt_id: string;
  quiz_id: string;
  score: number;
  total_marks: number;
  percentage: number;
  passed: boolean;
  passing_score: number;
  review: QuizReviewItem[];
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  user_id: string;
  score: number;
  total_marks: number;
  percentage: number;
  passed: boolean;
  answers: Record<string, number>;
  started_at: string;
  completed_at: string;
  quizzes?: { title: string };
}
