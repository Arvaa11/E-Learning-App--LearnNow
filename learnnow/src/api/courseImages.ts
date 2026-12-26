export const CUSTOM_COURSE_IMAGES: Record<string, string> = {
  // Primary course IDs (match exact filenames in public/courses/, or paste external https:// URLs)
  'ai-agents-101': '/courses/AIML.jfif',
  'react-ts-arch': '/courses/React Server.jfif',
  'data-analytics-py': '/courses/Data Scientist.jfif',
  'design-systems-figma': '/courses/design system.jfif',
  'ai-product-strategy': '/courses/analysis.jfif',

  // Aliases
  'course-1': '/courses/AIML.jfif',
  'course-2': '/courses/React Server.jfif',
  'course-3': '/courses/Data Scientist.jfif',
  'course-4': '/courses/design system.jfif',
  'course-5': '/courses/analysis.jfif',
  'course-6': '/courses/course-6.jpg',
  'course-7': '/courses/course-7.jpg',
  'course-8': '/courses/course-8.jpg',
};

export const DEFAULT_COURSE_IMAGE = '/courses/AIML.jfif';

export function resolveCourseImage(courseId: string, fallbackImage?: string): string {
  const custom = CUSTOM_COURSE_IMAGES[courseId]?.trim();
  if (custom) {
    return encodeURI(custom);
  }
  const trimmed = fallbackImage?.trim();
  return trimmed && trimmed.length > 0 ? encodeURI(trimmed) : encodeURI(DEFAULT_COURSE_IMAGE);
}