import { useForm, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Form, Button, Card, Alert } from 'react-bootstrap';
import { useAppContext } from '../../contexts/AppContext';
import { getStudentById, updateStudentCourse } from '../../services/studentService';
import { updateCourseStudent } from '../../services/courseService';

const courseSchema = yup.object({
  courseName: yup
    .string()
    .required('Tên khóa học là bắt buộc'),
  classSchedule: yup
    .string()
    .required('Lịch học là bắt buộc'),
  credits: yup
    .number()
    .required('Số tín chỉ là bắt buộc')
    .min(2, 'Số tín chỉ phải từ 2 đến 5')
    .max(5, 'Số tín chỉ phải từ 2 đến 5'),
  instructor: yup
    .string()
    .required('Tên giảng viên là bắt buộc')
    .min(3, 'Tên giảng viên phải có ít nhất 3 ký tự')
});

const schema = yup.object({
  studentId: yup
    .string()
    .required('Mã sinh viên là bắt buộc')
    .test('student-exists', 'Sinh viên không tồn tại', (value) => {
      if (!value) return false;
      const student = getStudentById(value);
      return !!student;
    }),
  semester: yup
    .string()
    .required('Học kỳ là bắt buộc'),
  courses: yup
    .array()
    .of(courseSchema)
    .min(1, 'Phải có ít nhất 1 khóa học')
    .max(5, 'Tối đa 5 khóa học')
    .test('no-duplicates', 'Không được trùng tên khóa học', function(courses) {
      if (!courses) return true;
      const courseNames = courses.map(c => c.courseName).filter(Boolean);
      const uniqueNames = new Set(courseNames);
      return uniqueNames.size === courseNames.length;
    })
});

const CourseScheduleForm = () => {
  const { courses: availableCourses, refreshData } = useAppContext();
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
    reset
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: {
      courses: [{ courseName: '', classSchedule: '', credits: 2, instructor: '' }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'courses'
  });

  const watchedCourses = watch('courses');
  const totalCredits = watchedCourses?.reduce((sum, course) => {
    return sum + (parseInt(course.credits) || 0);
  }, 0) || 0;

  const onSubmit = (data) => {
    const student = getStudentById(data.studentId);

    if (!student) {
      alert('Không tìm thấy sinh viên');
      return;
    }

    data.courses.forEach((courseData) => {
      const course = availableCourses.find(c => c.courseName === courseData.courseName);
      
      if (course) {
        const studentCourseData = {
          courseId: course.courseId,
          courseName: courseData.courseName,
          status: 'SCHEDULED',
          semester: data.semester,
          classSchedule: courseData.classSchedule,
          credits: courseData.credits,
          instructor: courseData.instructor
        };

        updateStudentCourse(data.studentId, studentCourseData);

        // Update course's students
        updateCourseStudent(
          course.courseId,
          data.studentId,
          'SCHEDULED',
          { semester: data.semester }
        );
      }
    });

    refreshData();

    alert('Đăng ký lịch học thành công!');

    reset({
      courses: [{ courseName: '', classSchedule: '', credits: 2, instructor: '' }]
    });
  };

  const canAddMore = fields.length < 5;
  const canRemove = fields.length > 1;

  return (
    <Card className="shadow-sm">
      <Card.Header as="h4" className="bg-primary text-white">
        Đăng Ký Lịch Học
      </Card.Header>
      <Card.Body>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <Form.Group className="mb-3">
            <Form.Label>Mã Sinh Viên</Form.Label>
            <Form.Control
              type="text"
              placeholder="Nhập mã sinh viên"
              {...register('studentId')}
              isInvalid={!!errors.studentId}
            />
            <Form.Control.Feedback type="invalid">
              {errors.studentId?.message}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Học Kỳ</Form.Label>
            <Form.Control
              type="text"
              placeholder="Ví dụ: HK1 2024-2025"
              {...register('semester')}
              isInvalid={!!errors.semester}
            />
            <Form.Control.Feedback type="invalid">
              {errors.semester?.message}
            </Form.Control.Feedback>
          </Form.Group>

          <div className="mb-3">
            <Form.Label className="fw-bold">Danh Sách Khóa Học</Form.Label>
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
                    >
                      <option value="">Chọn khóa học</option>
                      {availableCourses.map((course) => (
                        <option key={course.courseId} value={course.courseName}>
                          {course.courseName}
                        </option>
                      ))}
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">
                      {errors.courses?.[index]?.courseName?.message}
                    </Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Lịch Học</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Ví dụ: Thứ 2, 4, 6 - 8:00-10:00"
                      {...register(`courses.${index}.classSchedule`)}
                      isInvalid={!!errors.courses?.[index]?.classSchedule}
                    />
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
                      {...register(`courses.${index}.credits`, { valueAsNumber: true })}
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
                {typeof errors.courses.message === 'string' 
                  ? errors.courses.message 
                  : errors.courses.root?.message || 'Có lỗi trong danh sách khóa học'}
              </Alert>
            )}

            <div className="mb-3">
              <Button
                variant="outline-primary"
                onClick={() => append({ courseName: '', classSchedule: '', credits: 2, instructor: '' })}
                disabled={!canAddMore}
              >
                + Thêm Khóa Học
              </Button>
              {!canAddMore && (
                <Form.Text className="text-muted d-block">
                  Đã đạt tối đa 5 khóa học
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
  );
};

export default CourseScheduleForm;

