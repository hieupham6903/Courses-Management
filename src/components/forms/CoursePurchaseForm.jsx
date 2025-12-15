import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Form, Button, Card, Alert } from "react-bootstrap";
import { useEffect } from "react";
import { useAppContext } from "../../contexts/AppContext";
import {
  getStudentById,
  updateStudentCourse,
} from "../../services/studentService";
import {
  getCourseById,
  updateCourseStudent,
} from "../../services/courseService";
import { formatCurrency } from "../../utils/currency";
import { DISCOUNT_CODES } from "../../utils/constants";

// Yup validation schema
const schema = yup.object({
  studentId: yup
    .string()
    .required("Mã sinh viên là bắt buộc")
    .test("student-exists", "Sinh viên không tồn tại", (value) => {
      if (!value) return false;
      const student = getStudentById(value);
      return !!student;
    }),
  courseId: yup.string().required("Khóa học là bắt buộc"),
  courseFee: yup.number().required(),
  numberOfMonths: yup
    .number()
    .required("Số tháng là bắt buộc")
    .min(1, "Số tháng phải từ 1 đến 12")
    .max(12, "Số tháng phải từ 1 đến 12"),
  discountCode: yup
    .string()
    .test("discount-code", "Mã giảm giá không hợp lệ", function (value) {
      if (!value) return true;
      return Object.prototype.hasOwnProperty.call(
        DISCOUNT_CODES,
        value.toUpperCase()
      );
    }),
  discountPercentage: yup.number().default(0),
  totalFee: yup.number().required(),
});

const CoursePurchaseForm = () => {
  const { courses, refreshData } = useAppContext();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      courseFee: 0,
      discountPercentage: 0,
      totalFee: 0,
      numberOfMonths: 1,
    },
  });

  const selectedCourseId = watch("courseId");
  const courseFee = watch("courseFee");
  const numberOfMonths = watch("numberOfMonths");
  const discountCode = watch("discountCode");
  const discountPercentage = watch("discountPercentage");
  const totalFee = watch("totalFee");

  useEffect(() => {
    if (selectedCourseId) {
      const course = getCourseById(selectedCourseId);
      if (course) {
        setValue("courseFee", course.pricePerMonth);
      }
    } else {
      setValue("courseFee", 0);
    }
  }, [selectedCourseId, setValue]);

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

  const onSubmit = (data) => {
    const student = getStudentById(data.studentId);
    const course = getCourseById(data.courseId);

    if (!student || !course) {
      alert("Không tìm thấy sinh viên hoặc khóa học");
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
      purchasedAt: new Date().toISOString(),
    };

    updateStudentCourse(data.studentId, courseData);

    updateCourseStudent(data.courseId, data.studentId, "PURCHASED");

    refreshData();

    alert("Đăng ký khóa học thành công!");

    reset();
  };

  return (
    <Card className="shadow-sm">
      <Card.Header as="h4" className="bg-primary text-white">
        Mua Khóa Học
      </Card.Header>
      <Card.Body>
        <Form onSubmit={handleSubmit(onSubmit)}>

          <Form.Group className="mb-3">
            <Form.Label>Mã Sinh Viên</Form.Label>
            <Form.Control
              type="text"
              placeholder="Nhập mã sinh viên"
              {...register("studentId")}
              isInvalid={!!errors.studentId}
            />
            <Form.Control.Feedback type="invalid">
              {errors.studentId?.message}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Khóa Học</Form.Label>
            <Form.Select
              {...register("courseId")}
              isInvalid={!!errors.courseId}
            >
              <option value="">Chọn khóa học</option>
              {courses.map((course) => (
                <option key={course.courseId} value={course.courseId}>
                  {course.courseName} - {formatCurrency(course.pricePerMonth)}
                  /tháng
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {errors.courseId?.message}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Học Phí Khóa Học (mỗi tháng)</Form.Label>
            <Form.Control
              type="text"
              value={formatCurrency(courseFee)}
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
              isInvalid={!!errors.discountCode}
            />
            <Form.Control.Feedback type="invalid">
              {errors.discountCode?.message}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
              Các mã hợp lệ: STUDENT10, STUDENT20, STUDENT30, SUMMER2024,
              WELCOME50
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
              value={formatCurrency(totalFee)}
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
            <Button type="submit" variant="primary" size="lg">
              Mua Khóa Học
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default CoursePurchaseForm;
