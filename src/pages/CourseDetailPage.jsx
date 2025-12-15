import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Alert,
  Badge,
} from "react-bootstrap";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { getCourseById, updateCourseStudent } from "../services/courseService";
import {
  getStudentById,
  updateStudentCourse,
} from "../services/studentService";
import { formatVND } from "../utils/currency";
import { DISCOUNT_CODES } from "../utils/constants";
import { useAuth } from "../hooks/useAuth";

const purchaseSchema = yup.object({
  studentId: yup.string().required("Mã sinh viên là bắt buộc"),
  courseId: yup.string().required(),
  courseFee: yup.number().required(),
  numberOfMonths: yup
    .number()
    .required("Số tháng là bắt buộc")
    .min(1, "Số tháng phải từ 1 đến 12")
    .max(12, "Số tháng phải từ 1 đến 12"),
  discountCode: yup
    .string()
    .test("discount-code", "Mã giảm giá không hợp lệ", function (value) {
      if (!value) return true; // Optional
      return Object.prototype.hasOwnProperty.call(
        DISCOUNT_CODES,
        value.toUpperCase()
      );
    }),
  discountPercentage: yup.number().default(0),
  totalFee: yup.number().required(),
});

const CourseDetailPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(purchaseSchema),
    mode: "onChange",
    defaultValues: {
      courseId: courseId,
      courseFee: 0,
      discountPercentage: 0,
      totalFee: 0,
      numberOfMonths: 1,
    },
  });

  const selectedCourse = watch("courseId");
  const courseFee = watch("courseFee");
  const numberOfMonths = watch("numberOfMonths");
  const discountCode = watch("discountCode");
  const discountPercentage = watch("discountPercentage");
  const totalFee = watch("totalFee");

  useEffect(() => {
    const loadCourse = () => {
      const courseData = getCourseById(courseId);
      if (courseData) {
        setCourse(courseData);
        setValue("courseFee", courseData.pricePerMonth);
      }
      setLoading(false);
    };
    loadCourse();
  }, [courseId, setValue]);

  useEffect(() => {
    if (selectedCourse && course) {
      setValue("courseFee", course.pricePerMonth);
    }
  }, [selectedCourse, course, setValue]);

  useEffect(() => {
    if (discountCode) {
      const code = discountCode.toUpperCase();
      if (DISCOUNT_CODES[code]) {
        setValue("discountPercentage", DISCOUNT_CODES[code], {
          shouldValidate: true,
        });
      } else {
        setValue("discountPercentage", 0);
      }
    } else {
      setValue("discountPercentage", 0);
    }
  }, [discountCode, setValue]);

  useEffect(() => {
    if (courseFee && numberOfMonths) {
      const baseTotal = courseFee * numberOfMonths;
      const discountAmount = baseTotal * (discountPercentage / 100);
      const finalTotal = baseTotal - discountAmount;
      setValue("totalFee", finalTotal);
    } else {
      setValue("totalFee", 0);
    }
  }, [courseFee, numberOfMonths, discountPercentage, setValue]);

  useEffect(() => {
    if (user?.role === "STUDENT" && user?.studentId) {
      setValue("studentId", user.studentId);
    }
  }, [user, setValue]);

  const onSubmit = (data) => {
    if (!user) {
      alert("Vui lòng đăng nhập để mua khóa học");
      navigate("/login");
      return;
    }

    const student = getStudentById(data.studentId);
    if (!student) {
      alert("Không tìm thấy sinh viên");
      return;
    }

    const alreadyHasCourse = student.courses?.some(
      (c) =>
        c.courseId === data.courseId &&
        (c.status === "PURCHASED" || c.status === "SCHEDULED")
    );
    if (alreadyHasCourse) {
      alert("Bạn đã mua hoặc đăng ký khóa học này rồi.");
      return;
    }

    const courseData = {
      courseId: data.courseId,
      courseName: course.courseName,
      status: "PURCHASED",
      numberOfMonths: data.numberOfMonths,
      totalFee: data.totalFee,
      purchasedAt: new Date().toISOString().split("T")[0],
    };

    updateStudentCourse(data.studentId, courseData);

    updateCourseStudent(data.courseId, data.studentId, "PURCHASED");

    alert("Đăng ký khóa học thành công!");
    navigate("/courses");
  };

  if (loading) {
    return (
      <Container
        fluid
        className="py-4 px-4 h-100 d-flex align-items-center justify-content-center"
      >
        <div className="text-center">Đang tải...</div>
      </Container>
    );
  }

  if (!course) {
    return (
      <Container fluid className="py-4 px-4 h-100">
        <Alert variant="danger">Không tìm thấy khóa học</Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4 px-4 h-100">
      <Row>
        <Col md={8}>
          <Card className="mb-4 shadow-sm">
            <div
              className="bg-secondary"
              style={{
                height: "400px",
                backgroundImage: course.imageUrl
                  ? `url(${course.imageUrl})`
                  : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {!course.imageUrl && (
                <div className="d-flex align-items-center justify-content-center h-100 text-white">
                  <span style={{ fontSize: "72px" }}>📚</span>
                </div>
              )}
            </div>
            <Card.Body>
              <h2>{course.courseName}</h2>
              <p className="text-muted">{course.description}</p>
              <div className="d-flex gap-3 mb-3">
                <Badge bg="warning" className="p-2">
                  ⭐ 4.8 (1.2k reviews)
                </Badge>
                <Badge bg="info" className="p-2">
                  14 Hours
                </Badge>
                <Badge bg="success" className="p-2">
                  Beginner
                </Badge>
                <Badge bg="secondary" className="p-2">
                  English
                </Badge>
              </div>
              <p className="text-muted small">Last updated May 2024</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm sticky-top" style={{ top: "20px" }}>
            <Card.Header as="h5" className="bg-primary text-white">
              Đăng Ký Khóa Học
            </Card.Header>
            <Card.Body>
              {!user && (
                <Alert variant="warning" className="mb-3">
                  <strong>Vui lòng đăng nhập</strong> để mua khóa học.{" "}
                  <Link to="/login" className="alert-link">
                    Đăng nhập ngay
                  </Link>
                </Alert>
              )}
              <Form onSubmit={handleSubmit(onSubmit)}>
                <Form.Group className="mb-3">
                  <Form.Label>Mã Sinh Viên</Form.Label>
                  <Form.Control
                    type="text"
                    {...register("studentId")}
                    readOnly={user?.role === "STUDENT"}
                    disabled={!user}
                    isInvalid={!!errors.studentId}
                    placeholder={!user ? "Vui lòng đăng nhập" : ""}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.studentId?.message}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Học Phí (mỗi tháng)</Form.Label>
                  <Form.Control
                    type="text"
                    value={formatVND(courseFee)}
                    readOnly
                    className="bg-light"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Số Tháng (1-12)</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    max="12"
                    {...register("numberOfMonths", { valueAsNumber: true })}
                    disabled={!user}
                    isInvalid={!!errors.numberOfMonths}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.numberOfMonths?.message}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Mã Giảm Giá (Tùy chọn)</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Nhập mã giảm giá"
                    {...register("discountCode")}
                    disabled={!user}
                    isInvalid={!!errors.discountCode}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.discountCode?.message}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Các mã hợp lệ: STUDENT10, STUDENT20, EARLYBIRD
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Phần Trăm Giảm Giá</Form.Label>
                  <Form.Control
                    type="text"
                    value={`${discountPercentage}%`}
                    readOnly
                    className="bg-light"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Tổng Học Phí</Form.Label>
                  <Form.Control
                    type="text"
                    value={formatVND(totalFee)}
                    readOnly
                    className="bg-light fw-bold"
                  />
                </Form.Group>

                {totalFee > 50000000 && (
                  <Alert variant="success" className="mb-3">
                    Miễn phí tài liệu học
                  </Alert>
                )}

                <div className="d-grid">
                  {!user ? (
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      onClick={() => navigate("/login")}
                    >
                      Đăng Nhập Để Mua
                    </Button>
                  ) : (
                    <Button type="submit" variant="primary" size="lg">
                      Đăng Ký / Mua Khóa Học
                    </Button>
                  )}
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default CourseDetailPage;
