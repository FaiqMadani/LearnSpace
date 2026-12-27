import { LearningCourse } from '../types/learning';
import { COURSES_PART_A } from './coursesPartA';
import { COURSES_PART_B } from './coursesPartB';

export const COURSES: LearningCourse[] = [...COURSES_PART_A, ...COURSES_PART_B];

export function getCourseById(courseId: string): LearningCourse | undefined {
  return COURSES.find((course) => course.id === courseId);
}
