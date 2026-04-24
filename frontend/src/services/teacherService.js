import axiosInstance from "../api/axiosInstance";

export const getTeachers = (page = 1, limit = 10) =>
  axiosInstance.get(`/teachers?page=${page}&limit=${limit}`);

export const createTeacher = (data) =>
  axiosInstance.post("/teachers", data);

export const updateTeacher = (id, data) =>
  axiosInstance.put(`/teachers/${id}`, data);

export const deleteTeacher = (id) =>
  axiosInstance.delete(`/teachers/${id}`);
