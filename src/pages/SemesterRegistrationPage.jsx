import { Container, Card, Form, Button, Alert } from "react-bootstrap";
import { useForm, useFieldArray } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import {
  getStudentById,
  updateStudentCourse,
} from "../services/studentService";
import { getCourses, updateCourseStudent } from "../services/courseService";
import { SEMESTER_OPTIONS, WEEKDAYS } from "../utils/constants";

const courseSchema = yup.object({
  courseName: yup.string().required("Tên khóa học là bắt buộc"),
  classSchedule: yup.string().required("Lịch học là bắt buộc"),
  credits: yup
    .number()
    .required("Số tín chỉ là bắt buộc")
    .min(2, "Số tín chỉ phải từ 2 đến 5")
    .max(5, "Số tín chỉ phải từ 2 đến 5"),
  instructor: yup
    .string()
    .required("Tên giảng viên là bắt buộc")
    .min(3, "Tên giảng viên phải có ít nhất 3 ký tự"),
});

const ScheduleRegistrationSchema = yup.object({
  studentId: yup
    .string()
    .required("Mã sinh viên là bắt buộc")
    .test("student-exists", "Sinh viên không tồn tại", (value) => {
      if (!value) return false;
      const student = getStudentById(value);
      return !!student;
    }),
  semester: yup.string().required("Học kỳ là bắt buộc"),
  courses: yup
    .array()
    .of(courseSchema)
    .min(1, "Phải có ít nhất 1 khóa học")
    .max(5, "Tối đa 5 khóa học")
    .test("no-duplicates", "Không được trùng tên khóa học", function (courses) {
      if (!courses) return true;
      const courseNames = courses.map((c) => c.courseName).filter(Boolean);
      const uniqueNames = new Set(courseNames);
      return uniqueNames.size === courseNames.length;
    }),
});

const SemesterRegistrationPage = () => {
  const { user } = useAuth();
  const [successMessage, setSuccessMessage] = useState("");
  const allCourses = getCourses();

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(ScheduleRegistrationSchema),
    mode: "onChange",
    defaultValues: {
      courses: [
        { courseName: "", classSchedule: "", credits: 2, instructor: "" },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "courses",
  });

  const watchedCourses = watch("courses");
  const watchedStudentId = watch("studentId");
  const totalCredits =
    watchedCourses?.reduce((sum, course) => {
      return sum + (parseInt(course.credits) || 0);
    }, 0) || 0;

  useEffect(() => {
    if (user?.role === "STUDENT" && user?.studentId) {
      setValue("studentId", user.studentId);
    }
  }, [user, setValue]);

  const getPurchasedCourses = () => {
    if (!watchedStudentId) return [];

    const student = getStudentById(watchedStudentId);
    if (!student || !student.courses) return [];

    const purchasedCourseIds = student.courses
      .filter((c) => c.status === "PURCHASED")
      .map((c) => c.courseId);

    return allCourses.filter((course) =>
      purchasedCourseIds.includes(course.courseId)
    );
  };

  const purchasedCourses = getPurchasedCourses();

  const onSubmit = (data) => {
    const student = getStudentById(data.studentId);
    if (!student) {
      alert("Không tìm thấy sinh viên");
      return;
    }

    const purchasedCourseIds = student.courses
      .filter((c) => c.status === "PURCHASED")
      .map((c) => c.courseId);

    const invalidCourses = data.courses.filter((courseData) => {
      const course = allCourses.find(
        (c) => c.courseName === courseData.courseName
      );
      return course && !purchasedCourseIds.includes(course.courseId);
    });

    if (invalidCourses.length > 0) {
      alert("Bạn chỉ có thể đăng ký lịch học cho những khóa học đã mua!");
      return;
    }

    data.courses.forEach((courseData) => {
      const course = allCourses.find(
        (c) => c.courseName === courseData.courseName
      );

      if (course) {
        const studentCourseData = {
          courseId: course.courseId,
          courseName: courseData.courseName,
          status: "SCHEDULED",
          semester: data.semester,
          classSchedule: courseData.classSchedule,
          credits: courseData.credits,
          instructor: courseData.instructor,
        };

        updateStudentCourse(data.studentId, studentCourseData);

        updateCourseStudent(course.courseId, data.studentId, "SCHEDULED", {
          semester: data.semester,
        });
      }
    });

    console.log("Semester registration data:", data);
    setSuccessMessage("Đăng ký lịch học thành công!");

    reset({
      courses: [
        { courseName: "", classSchedule: "", credits: 2, instructor: "" },
      ],
    });
  };

  const canAddMore = fields.length < 5;
  const canRemove = fields.length > 1;

  return (
    <Container fluid className="py-4 px-4 h-100">
      <Card className="shadow-sm">
        <Card.Header as="h4" className="bg-primary text-white">
          Đăng Ký Lịch Học Học Kỳ
        </Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-4 p-3 bg-light rounded">
              <h5 className="mb-3">Thông Tin Sinh Viên</h5>

              <Form.Group className="mb-3">
                <Form.Label>Mã Sinh Viên</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Nhập mã sinh viên"
                  {...register("studentId")}
                  readOnly={user?.role === "STUDENT"}
                  isInvalid={!!errors.studentId}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.studentId?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Học Kỳ</Form.Label>
                <Form.Select
                  {...register("semester")}
                  isInvalid={!!errors.semester}
                >
                  <option value="">Chọn học kỳ</option>
                  {SEMESTER_OPTIONS.map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.semester?.message}
                </Form.Control.Feedback>
              </Form.Group>
            </div>

            <div className="mb-4">
              <h5 className="mb-3">Danh Sách Khóa Học</h5>

              {successMessage && (
                <Alert
                  variant="success"
                  className="mb-3"
                  dismissible
                  onClose={() => setSuccessMessage("")}
                >
                  <strong>{successMessage}</strong>
                </Alert>
              )}

              {watchedStudentId &&
                purchasedCourses.length === 0 &&
                !successMessage && (
                  <Alert variant="warning" className="mb-3">
                    <strong>Chưa có khóa học nào đã mua.</strong> Vui lòng mua
                    khóa học trước khi đăng ký lịch học.
                  </Alert>
                )}
              {fields.map((field, index) => (
                <Card key={field.id} className="mb-3 border">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="mb-0">Khóa học #{index + 1}</h6>
                      {canRemove && (
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => remove(index)}
                        >
                          Xóa
                        </Button>
                      )}
                    </div>

                    <Form.Group className="mb-3">
                      <Form.Label>Tên Khóa Học</Form.Label>
                      <Form.Select
                        {...register(`courses.${index}.courseName`)}
                        isInvalid={!!errors.courses?.[index]?.courseName}
                        disabled={purchasedCourses.length === 0}
                      >
                        <option value="">
                          {purchasedCourses.length === 0
                            ? "Chưa có khóa học đã mua"
                            : "Chọn khóa học đã mua"}
                        </option>
                        {purchasedCourses.map((course) => (
                          <option
                            key={course.courseId}
                            value={course.courseName}
                          >
                            {course.courseName}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.courses?.[index]?.courseName?.message}
                      </Form.Control.Feedback>
                      {purchasedCourses.length > 0 && (
                        <Form.Text className="text-muted">
                          Chỉ hiển thị các khóa học đã mua (PURCHASED)
                        </Form.Text>
                      )}
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Lịch Học</Form.Label>
                      <Form.Select
                        {...register(`courses.${index}.classSchedule`)}
                        isInvalid={!!errors.courses?.[index]?.classSchedule}
                      >
                        <option value="">Chọn ngày trong tuần</option>
                        {WEEKDAYS.map((day) => (
                          <option key={day} value={day}>
                            {day}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.courses?.[index]?.classSchedule?.message}
                      </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Số Tín Chỉ (2-5)</Form.Label>
                      <Form.Control
                        type="number"
                        min="2"
                        max="5"
                        {...register(`courses.${index}.credits`, {
                          valueAsNumber: true,
                        })}
                        isInvalid={!!errors.courses?.[index]?.credits}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.courses?.[index]?.credits?.message}
                      </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Giảng Viên</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Nhập tên giảng viên"
                        {...register(`courses.${index}.instructor`)}
                        isInvalid={!!errors.courses?.[index]?.instructor}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.courses?.[index]?.instructor?.message}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Card.Body>
                </Card>
              ))}

              {errors.courses && (
                <Alert variant="danger" className="mb-3">
                  {typeof errors.courses.message === "string"
                    ? errors.courses.message
                    : errors.courses.root?.message ||
                      "Có lỗi trong danh sách khóa học"}
                </Alert>
              )}

              <div className="mb-3">
                <Button
                  variant="outline-primary"
                  onClick={() =>
                    append({
                      courseName: "",
                      classSchedule: "",
                      credits: 1,
                      instructor: "",
                    })
                  }
                  disabled={!canAddMore || purchasedCourses.length === 0}
                >
                  + Thêm Khóa Học
                </Button>
                {!canAddMore && (
                  <Form.Text className="text-muted d-block">
                    Đã đạt tối đa 5 khóa học
                  </Form.Text>
                )}
                {purchasedCourses.length === 0 && (
                  <Form.Text className="text-muted d-block">
                    Vui lòng mua khóa học trước khi thêm vào lịch học
                  </Form.Text>
                )}
              </div>
            </div>

            <Alert variant="info" className="mb-3">
              <strong>Tổng số tín chỉ: {totalCredits}</strong>
              {totalCredits > 20 && (
                <div className="text-warning mt-2">
                  <strong>Cảnh báo:</strong> Tổng số tín chỉ vượt quá 20!
                </div>
              )}
            </Alert>

            <div className="d-grid">
              <Button type="submit" variant="primary" size="lg">
                Đăng Ký Lịch Học
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default SemesterRegistrationPage;
