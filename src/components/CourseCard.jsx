import { Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { formatVND } from "../utils/currency";

const CourseCard = ({ course }) => {
  return (
    <Card className="h-100 shadow-sm">
      <div
        className="bg-secondary"
        style={{
          height: "200px",
          backgroundImage: course.imageUrl ? `url(${course.imageUrl})` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {!course.imageUrl && (
          <div className="d-flex align-items-center justify-content-center h-100 text-white">
            <span style={{ fontSize: "48px" }}>📚</span>
          </div>
        )}
      </div>
      <Card.Body>
        <Card.Title>{course.courseName}</Card.Title>
        <Card.Text className="text-muted small">{course.description}</Card.Text>
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div>
            <strong className="text-primary">
              {formatVND(course.pricePerMonth)}
            </strong>
            <small className="text-muted"> /tháng</small>
          </div>
          <Link to={`/courses/${course.courseId}`}>
            <Button variant="primary" size="sm">
              Xem chi tiết
            </Button>
          </Link>
        </div>
      </Card.Body>
    </Card>
  );
};

export default CourseCard;
