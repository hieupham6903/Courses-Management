export const STORAGE_KEYS = {
  USERS: "users",
  STUDENTS: "students",
  COURSES: "courses",
};

export const DISCOUNT_CODES = {
  STUDENT10: 10,
  STUDENT20: 20,
  EARLYBIRD: 15,
};

export const SEMESTER_OPTIONS = [
  "Spring 2024",
  "Summer 2024",
  "Fall 2024",
  "Winter 2024",
];

export const WEEKDAYS = [
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
  "Chủ nhật",
];

export const DEFAULT_USERS = [
  {
    userId: "USER_001",
    email: "admin@gmail.com",
    password: "Admin123",
    role: "ADMIN",
    studentId: null,
  },
];

export const DEFAULT_COURSES = [
  {
    courseId: "CS101",
    courseName: "Introduction to Computer Science",
    description: "Learn the fundamentals of computer science and programming",
    pricePerMonth: 5000000,
    imageUrl:
      "https://plus.unsplash.com/premium_photo-1685086785054-d047cdc0e525?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    status: "published",
    students: [],
  },
  {
    courseId: "MATH201",
    courseName: "Advanced Mathematics",
    description: "Deep dive into calculus, algebra, and mathematical analysis",
    pricePerMonth: 6000000,
    imageUrl:
      "https://plus.unsplash.com/premium_vector-1723624362557-9bac9d98591d?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    status: "published",
    students: [],
  },
  {
    courseId: "ENG301",
    courseName: "English Literature",
    description: "Explore classic and modern English literature",
    pricePerMonth: 4000000,
    imageUrl:
      "https://plus.unsplash.com/premium_photo-1682125773446-259ce64f9dd7?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    status: "published",
    students: [],
  },
  {
    courseId: "PHY401",
    courseName: "Physics Fundamentals",
    description: "Understanding the laws of physics and their applications",
    pricePerMonth: 5500000,
    imageUrl:
      "https://images.unsplash.com/photo-1758685848612-dc8d3c0e9646?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    status: "published",
    students: [],
  },
];
