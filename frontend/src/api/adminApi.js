import { apiClient } from './auth';

// 1. Dashboard Stats
export const getAdminDashboardStats = async () => {
  const response = await apiClient.get('/api/v1/admin/dashboard-stats');
  return response.data;
};

// 2. Faculty / Teachers Management
export const getAdminTeachers = async () => {
  const response = await apiClient.get('/api/v1/admin/teachers');
  return response.data;
};

export const addAdminTeacher = async (teacherData) => {
  const response = await apiClient.post('/api/v1/admin/teachers', teacherData);
  return response.data;
};

export const updateAdminTeacher = async (id, teacherData) => {
  const response = await apiClient.put(`/api/v1/admin/teachers/${id}`, teacherData);
  return response.data;
};

export const deleteAdminTeacher = async (id) => {
  const response = await apiClient.delete(`/api/v1/admin/teachers/${id}`);
  return response.data;
};

// 3. Students & Admissions Management
export const getAdminStudents = async () => {
  const response = await apiClient.get('/api/v1/admin/students');
  return response.data;
};

export const admitAdminStudent = async (studentData) => {
  const response = await apiClient.post('/api/v1/admin/students', studentData);
  return response.data;
};

export const updateAdminStudent = async (id, studentData) => {
  const response = await apiClient.put(`/api/v1/admin/students/${id}`, studentData);
  return response.data;
};

export const deleteAdminStudent = async (id) => {
  const response = await apiClient.delete(`/api/v1/admin/students/${id}`);
  return response.data;
};

// 4. Classes & Coaching Batches
export const getAdminAcademics = async () => {
  const response = await apiClient.get('/api/v1/admin/academics');
  return response.data;
};

export const createAdminClass = async (classData) => {
  const response = await apiClient.post('/api/v1/admin/classes', classData);
  return response.data;
};

export const createAdminBatch = async (batchData) => {
  const response = await apiClient.post('/api/v1/admin/batches', batchData);
  return response.data;
};

// 5. Institutional Examinations
export const getAdminExams = async () => {
  const response = await apiClient.get('/api/v1/admin/exams');
  return response.data;
};

export const scheduleAdminExam = async (examData) => {
  const response = await apiClient.post('/api/v1/admin/exams', examData);
  return response.data;
};

export const toggleAdminExamStatus = async (id) => {
  const response = await apiClient.patch(`/api/v1/admin/exams/${id}/toggle`);
  return response.data;
};

// 6. Reports & Analytics
export const getAdminReports = async () => {
  const response = await apiClient.get('/api/v1/admin/reports');
  return response.data;
};

// 7. Institution Settings
export const getAdminSettings = async () => {
  const response = await apiClient.get('/api/v1/admin/settings');
  return response.data;
};

export const updateAdminSettings = async (settingsData) => {
  const response = await apiClient.put('/api/v1/admin/settings', settingsData);
  return response.data;
};
