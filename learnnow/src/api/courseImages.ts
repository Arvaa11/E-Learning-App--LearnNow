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

export const CUSTOM_COURSE_VIDEOS: Record<string, string> = {
  // Primary course IDs (match exact filenames in public/videos/, or paste external https:// URLs)
  'ai-agents-101': '/videos/ai-agents-101.mp4',
  'react-ts-arch': '/videos/react-ts-arch.mp4',
  'data-analytics-py': '/videos/data-analytics-py.mp4',
  'design-systems-figma': '/videos/design-systems-figma.mp4',
  'ai-product-strategy': '/videos/ai-product-strategy.mp4',

  // Aliases
  'course-1': '/videos/ai-agents-101.mp4',
  'course-2': '/videos/react-ts-arch.mp4',
  'course-3': '/videos/data-analytics-py.mp4',
  'course-4': '/videos/design-systems-figma.mp4',
  'course-5': '/videos/ai-product-strategy.mp4',
  'course-6': '/videos/course-6.mp4',
  'course-7': '/videos/course-7.mp4',
  'course-8': '/videos/course-8.mp4',
};

export const DEFAULT_COURSE_VIDEO =
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

export function resolveCourseVideo(courseId: string, fallbackVideo?: string): string {
  const custom = CUSTOM_COURSE_VIDEOS[courseId]?.trim();
  if (custom) {
    return encodeURI(custom);
  }
  const trimmed = fallbackVideo?.trim();
  return trimmed && trimmed.length > 0 ? encodeURI(trimmed) : encodeURI(DEFAULT_COURSE_VIDEO);
}