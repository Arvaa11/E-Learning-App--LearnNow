export const CUSTOM_COURSE_IMAGES: Record<string, string> = {
  // Primary course IDs from MOCK_COURSES
  'ai-agents-101': ' /AIML.jfif',
  'react-ts-arch': ' /React Server.jfif',
  'data-analytics-py': ' /Data Scientist.jfif',
  'design-systems-figma': ' /design system.jfif',
  'ai-product-strategy': ' /analysis.jfif',

  // Optional legacy / numbered aliases
  'course-1': '/AIML.jfif',
  'course-2': ' /React Server.jfif',
  'course-3': ' /Data Scientist.jfif',
  'course-4': ' /design system.jfif',
  'course-5': ' /analysis.jfif',
  'course-6': ' /AIML.jfif',
  'course-7': ' /React Server.jfif',
  'course-8': ' /Data Scientist.jfif',
};

export function resolveCourseImage(courseId: string, fallbackImage: string): string {
  return CUSTOM_COURSE_IMAGES[courseId] ?? fallbackImage;
}