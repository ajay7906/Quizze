import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// Pages
import RegisterPage from './pages/register/RegisterPage';
import Home from './pages/home/Home';
import AnalysisPage from './pages/analytic/AnalysisPage';
import ShareQuiz from './pages/sharequiz/ShareQuiz';
import Layout from './components/layout/Layout';
import QuestionPage from './pages/questionpage/QuestionPage';
import SuccessPage from './pages/successpage/SuccessPage';
import PracticePage from './pages/practice/PracticePage';
import PracticeSession from './pages/practice/PracticeSession';
import CreateQuizPage from './pages/createquiz/CreateQuizPage';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentAnalytics from './pages/student/StudentAnalytics';
import AssignmentManagement from './pages/teacher/AssignmentManagement';
import AddStudent from './pages/addStudent/AddStudent';

// Admin Suite Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminTeachers from './pages/admin/AdminTeachers';
import AdminStudents from './pages/admin/AdminStudents';
import AdminClassesBatches from './pages/admin/AdminClassesBatches';
import AdminExams from './pages/admin/AdminExams';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';

// Context
import AuthContext from './context/AuthContext';

const App = () => {
  const { isLoggedIn, role, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white font-semibold">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400">Loading Quizze Suite...</p>
        </div>
      </div>
    );
  }

  // Helper for root redirect based on user role
  const getRoleDefaultRoute = () => {
    if (!isLoggedIn) return <Navigate to="/register" replace />;
    if (role === 'admin') return <Navigate to="/admin" replace />;
    if (role === 'student') return <Navigate to="/student" replace />;
    return <Layout><Home /></Layout>;
  };

  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
      <div>
        <Routes>
          {/* Public & Authentication */}
          <Route
            path="/register"
            element={isLoggedIn ? (role === 'admin' ? <Navigate to="/admin" /> : role === 'student' ? <Navigate to="/student" /> : <Navigate to="/" />) : <RegisterPage />}
          />
          
          {/* Shareable / Public Quiz Runner */}
          <Route path="/sharequiz/:quizId" element={<ShareQuiz />} />
          <Route path="/successpage" element={<SuccessPage />} />

          {/* Root Navigation */}
          <Route path="/" element={getRoleDefaultRoute()} />

          {/* ================= INSTITUTION ADMIN ROUTES ================= */}
          <Route
            path="/admin"
            element={isLoggedIn && role === 'admin' ? <Layout><AdminDashboard /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/admin/teachers"
            element={isLoggedIn && role === 'admin' ? <Layout><AdminTeachers /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/admin/students"
            element={isLoggedIn && role === 'admin' ? <Layout><AdminStudents /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/admin/classes"
            element={isLoggedIn && role === 'admin' ? <Layout><AdminClassesBatches /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/admin/exams"
            element={isLoggedIn && role === 'admin' ? <Layout><AdminExams /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/admin/reports"
            element={isLoggedIn && role === 'admin' ? <Layout><AdminReports /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/admin/settings"
            element={isLoggedIn && role === 'admin' ? <Layout><AdminSettings /></Layout> : <Navigate to="/register" replace />}
          />

          {/* ================= TEACHER / EDUCATOR ROUTES ================= */}
          <Route
            path="/create-quiz"
            element={isLoggedIn && role !== 'student' ? <Layout><CreateQuizPage /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/add-students"
            element={isLoggedIn && (role === 'teacher' || role === 'admin') ? <Layout><AddStudent /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/assignments"
            element={isLoggedIn ? <Layout><AssignmentManagement /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/analytics"
            element={isLoggedIn && role !== 'student' ? <Layout><AnalysisPage /></Layout> : <Navigate to="/student/analytics" replace />}
          />
          <Route
            path="/questiondetails/:quizId"
            element={isLoggedIn ? <Layout><QuestionPage /></Layout> : <Navigate to="/register" replace />}
          />

          {/* ================= STUDENT ROUTES ================= */}
          <Route
            path="/student"
            element={isLoggedIn ? <Layout><StudentDashboard /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/student/analytics"
            element={isLoggedIn ? <Layout><StudentAnalytics /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/practice"
            element={isLoggedIn ? <Layout><PracticePage /></Layout> : <Navigate to="/register" replace />}
          />
          <Route
            path="/practice-session"
            element={isLoggedIn ? <PracticeSession /> : <Navigate to="/register" replace />}
          />

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
