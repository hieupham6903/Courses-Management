import { Container, Row, Col } from "react-bootstrap";
import CoursePurchaseForm from "../components/forms/CoursePurchaseForm";

const PurchaseCoursePage = () => {
  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={10} lg={8}>
          <CoursePurchaseForm />
        </Col>
      </Row>
    </Container>
  );
};

export default PurchaseCoursePage;
