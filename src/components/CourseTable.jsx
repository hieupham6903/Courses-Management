import { Table, Badge, Button } from 'react-bootstrap';
import { formatVND } from '../utils/currency';

const CourseTable = ({ courses, onEdit, onDelete }) => {
  return (
    <Table striped bordered hover responsive>
      <thead>
        <tr>
          <th>Course Info</th>
          <th>Description</th>
          <th>Price/Month</th>
          <th>Status</th>
          <th>Students</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {courses.length === 0 ? (
          <tr>
            <td colSpan={6} className="text-center text-muted">
              Không có khóa học nào
            </td>
          </tr>
        ) : (
          courses.map((course) => (
            <tr key={course.courseId}>
              <td>
                <div>
                  <strong>{course.courseName}</strong>
                  <br />
                  <small className="text-muted">{course.courseId}</small>
                </div>
              </td>
              <td>{course.description}</td>
              <td>{formatVND(course.pricePerMonth)}</td>
              <td>
                <Badge bg={course.status === 'published' ? 'success' : 'secondary'}>
                  {course.status}
                </Badge>
              </td>
              <td>{course.students?.length || 0}</td>
              <td>
                <Button
                  variant="outline-primary"
                  size="sm"
                  className="me-2"
                  onClick={() => onEdit(course)}
                >
                  Sửa
                </Button>
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={() => onDelete(course.courseId)}
                >
                  Xóa
                </Button>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </Table>
  );
};

export default CourseTable;

