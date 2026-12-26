export type CourseCategory =
  | 'AI & ML'
  | 'Web Dev'
  | 'Data Science'
  | 'UI/UX Design'
  | 'Business';

export interface Course {
  id: string;
  title: string;
  category: CourseCategory;
  subfield: string;
  instructor: string;
  rating: number;
  learners: number;
  price: number;
  originalPrice: number;
  isBestSeller: boolean;
  isTrending: boolean;
  image: string;
  videoUrl: string;
  tags?: string[];
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  createdAt: string;
  description: string;
  outcomes: string[];
  tools: string[];
  skills: string[];
  curriculum: {
    week: number;
    title: string;
    totalTime: string;
    lectures: number;
    days: { day: string; topic: string; duration: string }[];
  }[];
}

export interface VideoNote {
  id: string;
  videoId: string;
  timestamp: number;
  content: string;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
