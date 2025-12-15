import { Container, Row, Col } from 'react-bootstrap';
import CourseScheduleForm from '../components/forms/CourseScheduleForm';

const ScheduleCoursePage = () => {
  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={10} lg={8}>
          <CourseScheduleForm />
        </Col>
      </Row>
    </Container>
  );
};

export default ScheduleCoursePage;

