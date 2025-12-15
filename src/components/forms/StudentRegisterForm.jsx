import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Form, Button, Card, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { createUser } from "../../services/authService";
import { saveStudent } from "../../services/studentService";

const schema = yup.object({
  studentName: yup
    .string()
    .required("Tên sinh viên là bắt buộc")
    .min(3, "Tên phải có ít nhất 3 ký tự"),
  email: yup
    .string()
    .required("Email là bắt buộc")
    .email("Email không hợp lệ")
    .test(
      "student-email",
      "Email phải kết thúc bằng @student.edu.vn",
      (value) => {
        if (!value) return true;
        return value.endsWith("@student.edu.vn");
      }
    ),
  password: yup
    .string()
    .required("Mật khẩu là bắt buộc")
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự")
    .matches(/[A-Z]/, "Mật khẩu phải có ít nhất 1 chữ hoa")
    .matches(/[0-9]/, "Mật khẩu phải có ít nhất 1 số"),
  confirmPassword: yup
    .string()
    .required("Xác nhận mật khẩu là bắt buộc")
    .oneOf([yup.ref("password")], "Mật khẩu xác nhận không khớp"),
  studentId: yup
    .string()
    .required("Mã sinh viên là bắt buộc")
    .matches(/^\d{8}$/, "Mã sinh viên phải có đúng 8 chữ số"),
  phoneNumber: yup
    .string()
    .required("Số điện thoại là bắt buộc")
    .test(
      "vn-phone",
      "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0",
      (value) => {
        if (!value) return true;
        const phoneRegex = /^0\d{9}$/;
        return phoneRegex.test(value);
      }
    ),
  terms: yup.boolean().oneOf([true], "Bạn phải đồng ý với điều khoản"),
});

const StudentRegisterForm = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const onSubmit = (data) => {
    createUser({
      email: data.email,
      password: data.password,
      role: "STUDENT",
      studentId: data.studentId,
    });

    const student = {
      studentId: data.studentId,
      name: data.studentName,
      email: data.email,
      phoneNumber: data.phoneNumber,
      courses: [],
    };

    saveStudent(student);

    console.log("Student Registration Data:", {
      studentId: data.studentId,
      name: data.studentName,
      email: data.email,
      phoneNumber: data.phoneNumber,
    });

    alert("Đăng ký thành công");

    reset();
    navigate("/login");
  };

  return (
    <Card className="shadow-sm">
      <Card.Header as="h4" className="bg-primary text-white">
        Đăng Ký Sinh Viên
      </Card.Header>
      <Card.Body>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Tên Sinh Viên</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Nhập tên sinh viên"
                  {...register("studentName")}
                  isInvalid={!!errors.studentName}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.studentName?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="user@student.edu.vn"
                  {...register("email")}
                  isInvalid={!!errors.email}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.email?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Mật Khẩu</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Nhập mật khẩu"
                  {...register("password")}
                  isInvalid={!!errors.password}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.password?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Xác Nhận Mật Khẩu</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Nhập lại mật khẩu"
                  {...register("confirmPassword")}
                  isInvalid={!!errors.confirmPassword}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.confirmPassword?.message}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Mã Sinh Viên</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="12345678"
                  {...register("studentId")}
                  isInvalid={!!errors.studentId}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.studentId?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Số Điện Thoại</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="0123456789"
                  {...register("phoneNumber")}
                  isInvalid={!!errors.phoneNumber}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.phoneNumber?.message}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              label="Tôi đồng ý với các điều khoản và điều kiện"
              {...register("terms")}
              isInvalid={!!errors.terms}
            />
            {errors.terms && (
              <Form.Text className="text-danger d-block">
                {errors.terms?.message}
              </Form.Text>
            )}
          </Form.Group>

          <div className="d-grid">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!isValid}
            >
              Đăng Ký
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default StudentRegisterForm;
