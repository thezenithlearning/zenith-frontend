/**
 * A course with no price (empty or 0) shows "Free" unless the admin chose
 * "Hide price" (showFreePrice: false). Courses saved before the option existed
 * have no flag and keep showing "Free".
 */
export const isCoursePriceHidden = (course: {
  price?: number | null;
  showFreePrice?: boolean | null;
}): boolean => !(Number(course.price ?? 0) > 0) && course.showFreePrice === false;
