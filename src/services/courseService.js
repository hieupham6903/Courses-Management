import { DEFAULT_COURSES } from "../utils/constants";

const STORAGE_KEY = "courses";

const initializeCourses = () => {
  const existingCourses = localStorage.getItem(STORAGE_KEY);
  if (!existingCourses) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_COURSES));
    return DEFAULT_COURSES;
  }
  return JSON.parse(existingCourses);
};

export const getCourses = () => {
  return initializeCourses();
};

export const getCourseById = (courseId) => {
  const courses = getCourses();
  return courses.find((c) => c.courseId === courseId) || null;
};

export const saveCourse = (courseData) => {
  const courses = getCourses();
  const existingIndex = courses.findIndex(
    (c) => c.courseId === courseData.courseId
  );

  if (existingIndex >= 0) {
    courses[existingIndex] = { ...courses[existingIndex], ...courseData };
  } else {
    const newCourse = {
      courseId: courseData.courseId || `COURSE_${Date.now()}`,
      ...courseData,
      students: courseData.students || [],
    };
    courses.push(newCourse);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  return courses[existingIndex >= 0 ? existingIndex : courses.length - 1];
};

export const deleteCourse = (courseId) => {
  const courses = getCourses();
  const filtered = courses.filter((c) => c.courseId !== courseId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

export const updateCourseStudent = (
  courseId,
  studentId,
  status,
  additionalData = {}
) => {
  const course = getCourseById(courseId);
  if (!course) {
    throw new Error(`Course with ID ${courseId} not found`);
  }

  const existingStudentIndex = course.students.findIndex(
    (s) => s.studentId === studentId
  );

  const studentData = {
    studentId,
    status,
    ...additionalData,
  };

  if (existingStudentIndex >= 0) {
    course.students[existingStudentIndex] = {
      ...course.students[existingStudentIndex],
      ...studentData,
    };
  } else {
    course.students.push(studentData);
  }

  return saveCourse(course);
};
