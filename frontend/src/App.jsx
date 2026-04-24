import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import TeachersPage from "./pages/TeachersPage";
import TeacherPositionsPage from "./pages/TeacherPositionsPage";
import "./index.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/teachers" replace />} />
          <Route path="teachers" element={<TeachersPage />} />
          <Route path="teacher-positions" element={<TeacherPositionsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
