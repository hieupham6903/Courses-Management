import { createContext, useContext, useState, useEffect } from "react";
import { getStudents } from "../services/studentService";
import { getCourses } from "../services/courseService";

const AppContext = createContext();

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);

  // Load data from localStorage on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setStudents(getStudents());
    setCourses(getCourses());
  };

  const refreshData = () => {
    loadData();
  };

  const value = {
    students,
    courses,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
