import axiosInstance from "../api/axiosInstance";

export const getTeacherPositions = () =>
  axiosInstance.get("/teacher-positions");

export const createTeacherPosition = (data) =>
  axiosInstance.post("/teacher-positions", data);

export const updateTeacherPosition = (id, data) =>
  axiosInstance.put(`/teacher-positions/${id}`, data);

export const deleteTeacherPosition = (id) =>
  axiosInstance.delete(`/teacher-positions/${id}`);
