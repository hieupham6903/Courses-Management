const STORAGE_KEY = "students";

export const getStudents = () => {
  const students = localStorage.getItem(STORAGE_KEY);
  if (!students) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    return [];
  }
  return JSON.parse(students);
};

export const getStudentById = (studentId) => {
  const students = getStudents();
  return students.find((s) => s.studentId === studentId) || null;
};

export const saveStudent = (studentData) => {
  const students = getStudents();
  const existingIndex = students.findIndex(
    (s) => s.studentId === studentData.studentId
  );

  if (existingIndex >= 0) {
    students[existingIndex] = { ...students[existingIndex], ...studentData };
  } else {
    students.push({
      ...studentData,
      courses: studentData.courses || [],
    });
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  return students[existingIndex >= 0 ? existingIndex : students.length - 1];
};

export const updateStudentCourse = (studentId, courseData) => {
  const student = getStudentById(studentId);
  if (!student) {
    throw new Error(`Student with ID ${studentId} not found`);
  }

  const existingCourseIndex = student.courses.findIndex(
    (c) => c.courseId === courseData.courseId
  );

  if (existingCourseIndex >= 0) {
    student.courses[existingCourseIndex] = {
      ...student.courses[existingCourseIndex],
      ...courseData,
    };
  } else {
    student.courses.push(courseData);
  }

  return saveStudent(student);
};
