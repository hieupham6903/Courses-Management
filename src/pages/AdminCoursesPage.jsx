import { useState, useEffect } from "react";
import { Container, Card, Button, Form, Modal, Alert } from "react-bootstrap";
import {
  getCourses,
  saveCourse,
  deleteCourse,
} from "../services/courseService";
import CourseTable from "../components/CourseTable";
import { formatVND } from "../utils/currency";

const AdminCoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({
    courseName: "",
    description: "",
    pricePerMonth: 0,
    imageUrl: "",
    status: "published",
  });
  const loadCourses = () => {
    const allCourses = getCourses();
    setCourses(allCourses);
  };
  useEffect(() => {
    loadCourses();
  }, []);

  const handleAdd = () => {
    setEditingCourse(null);
    setFormData({
      courseName: "",
      description: "",
      pricePerMonth: 0,
      imageUrl: "",
      status: "published",
    });
    setShowModal(true);
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      courseName: course.courseName,
      description: course.description,
      pricePerMonth: course.pricePerMonth,
      imageUrl: course.imageUrl || "",
      status: course.status,
    });
    setShowModal(true);
  };

  const handleDelete = (courseId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa khóa học này?")) {
      deleteCourse(courseId);
      loadCourses();
    }
  };

  const handleSave = () => {
    if (!formData.courseName || !formData.description) {
      alert("Vui lòng điền đầy đủ thông tin");
      return;
    }

    const courseData = {
      ...(editingCourse && { courseId: editingCourse.courseId }),
      courseName: formData.courseName,
      description: formData.description,
      pricePerMonth: formData.pricePerMonth,
      imageUrl: formData.imageUrl,
      status: formData.status,
    };

    saveCourse(courseData);
    loadCourses();
    setShowModal(false);
  };

  return (
    <Container fluid className="py-4 px-4 h-100">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Courses</h2>
          <p className="text-muted mb-0">Manage your curriculum</p>
        </div>
        <Button variant="primary" onClick={handleAdd}>
          + Add Course
        </Button>
      </div>

      <Card className="shadow-sm">
        <Card.Body>
          <CourseTable
            courses={courses}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingCourse ? "Sửa Khóa Học" : "Thêm Khóa Học Mới"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Tên Khóa Học</Form.Label>
              <Form.Select
                value={formData.courseName}
                onChange={(e) => {
                  const selectedCourseName = e.target.value;
                  if (selectedCourseName) {
                    const selectedCourse = courses.find(
                      (c) => c.courseName === selectedCourseName
                    );
                    if (selectedCourse) {
                      setFormData({
                        courseName: selectedCourse.courseName,
                        description: selectedCourse.description,
                        pricePerMonth: selectedCourse.pricePerMonth,
                        imageUrl: selectedCourse.imageUrl || "",
                        status: selectedCourse.status,
                      });
                    } else {
                      setFormData({
                        ...formData,
                        courseName: selectedCourseName,
                      });
                    }
                  } else {
                    setFormData({ ...formData, courseName: "" });
                  }
                }}
              >
                <option value="">Chọn khóa học có sẵn hoặc nhập mới</option>
                {courses.map((course) => (
                  <option key={course.courseId} value={course.courseName}>
                    {course.courseName} ({formatVND(course.pricePerMonth)}
                    /tháng)
                  </option>
                ))}
              </Form.Select>
              <Form.Control
                className="mt-2"
                type="text"
                placeholder="Hoặc nhập tên khóa học mới"
                value={formData.courseName}
                onChange={(e) =>
                  setFormData({ ...formData, courseName: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Mô Tả</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Học Phí Mỗi Tháng (VND)</Form.Label>
              <Form.Control
                type="number"
                value={formData.pricePerMonth}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pricePerMonth: parseInt(e.target.value) || 0,
                  })
                }
              />
              {formData.pricePerMonth > 0 && (
                <Form.Text className="text-muted">
                  {formatVND(formData.pricePerMonth)}
                </Form.Text>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>URL Hình Ảnh (Tùy chọn)</Form.Label>
              <Form.Control
                type="text"
                placeholder="/images/course.png"
                value={formData.imageUrl}
                onChange={(e) =>
                  setFormData({ ...formData, imageUrl: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Trạng Thái</Form.Label>
              <Form.Select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Hủy
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Lưu
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminCoursesPage;
