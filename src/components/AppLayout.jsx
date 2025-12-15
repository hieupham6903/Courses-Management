import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const AppLayout = () => {
  const { user, logout, isAdmin, isStudent } = useAuth();

  return (
    <div className="app-layout d-flex flex-column min-vh-100">
      <Navbar bg="white" expand="lg" className="shadow-sm flex-shrink-0">
        <Container fluid>
          <Navbar.Brand as={Link} to="/" className="fw-bold text-primary">
            Course Management System
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/courses">
                Khóa Học
              </Nav.Link>
              {user && (
                <>
                  {isStudent && (
                    <Nav.Link as={Link} to="/semester-registration">
                      Đăng Ký Lịch Học
                    </Nav.Link>
                  )}
                  {isAdmin && (
                    <Nav.Link as={Link} to="/admin/courses">
                      Quản Lý Khóa Học
                    </Nav.Link>
                  )}
                </>
              )}
            </Nav>
            <Nav>
              {user ? (
                <>
                  <Navbar.Text className="me-3">
                    Xin chào, {user.email} ({user.role})
                  </Navbar.Text>
                  <Button variant="outline-danger" size="sm" onClick={logout}>
                    Đăng Xuất
                  </Button>
                </>
              ) : (
                <>
                  <Nav.Link as={Link} to="/login">
                    Đăng Nhập
                  </Nav.Link>
                  <Nav.Link as={Link} to="/register">
                    Đăng Ký
                  </Nav.Link>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <main className="flex-grow-1 d-flex flex-column overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
