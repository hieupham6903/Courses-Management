import { Container, Row, Col } from 'react-bootstrap';
import StudentRegisterForm from '../components/forms/StudentRegisterForm';

const RegisterPage = () => {
  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
      <Container fluid className="py-5">
        <Row className="justify-content-center">
          <Col xs={12} sm={11} md={10} lg={9} xl={8}>
            <StudentRegisterForm />
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default RegisterPage;

