import { Container, Row, Col } from 'react-bootstrap';
import { useEffect, useState } from 'react';
import { getCourses } from '../services/courseService';
import CourseCard from '../components/CourseCard';

const CourseListPage = () => {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const loadCourses = () => {
      const allCourses = getCourses();
      // Only show published courses
      const publishedCourses = allCourses.filter((c) => c.status === 'published');
      setCourses(publishedCourses);
    };
    loadCourses();
    // Reload when localStorage changes (simple polling)
    const interval = setInterval(loadCourses, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Container fluid className="py-4 px-4 h-100">
      <h2 className="mb-4">Danh Sách Khóa Học</h2>
      <Row className="g-4">
        {courses.map((course) => (
          <Col key={course.courseId} xs={12} sm={6} md={6} lg={4} xl={3}>
            <CourseCard course={course} />
          </Col>
        ))}
      </Row>
      {courses.length === 0 && (
        <div className="text-center text-muted py-5">
          <p>Chưa có khóa học nào</p>
        </div>
      )}
    </Container>
  );
};

export default CourseListPage;

