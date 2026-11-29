import React, { useContext, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import { apiClient } from '../../api/auth';

const AdminDashboard = () => {
  const { user, institution } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalTeachers: 0,
    totalStudents: 0,
    totalClasses: 0,
    activeExams: 0,
    averageAttendance: '94%',
    completionRate: '88%'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In Phase 3 this will fetch full institution analytics API
    // For now we load baseline metrics cleanly
    const fetchQuickStats = async () => {
      try {
        const response = await apiClient.get('/api/v1/user/me');
        if (response.data?.success) {
          // Set initial summary
          setStats((prev) => ({
            ...prev,
            totalTeachers: 8,
            totalStudents: 142,
            totalClasses: 6,
            activeExams: 4
          }));
        }
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuickStats();
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-medium backdrop-blur-sm mb-3">
              <span>🏛️ {institution?.name || 'EduQuest Global Academy'}</span>
              <span>•</span>
              <span className="font-mono">Code: {institution?.code || 'EDUQUEST'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.name || 'Administrator'}
            </h1>
            <p className="text-indigo-100 text-sm mt-1 max-w-xl">
              Centralized Institution Management: Monitor faculty workloads, student enrollments, institutional examinations, and academic metrics from one hub.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <NavLink
              to="/admin/teachers"
              className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-semibold text-xs sm:text-sm shadow-md hover:bg-indigo-50 transition"
            >
              + Add Faculty
            </NavLink>
            <NavLink
              to="/admin/exams"
              className="px-4 py-2.5 rounded-xl bg-indigo-500/40 text-white font-semibold text-xs sm:text-sm border border-white/20 hover:bg-indigo-500/60 transition backdrop-blur-sm"
            >
              Schedule Exam
            </NavLink>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Faculty */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Faculty & Teachers</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              👨‍🏫
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 mt-2">{stats.totalTeachers}</p>
          <div className="mt-2 text-xs text-indigo-600 font-medium flex items-center gap-1">
            <NavLink to="/admin/teachers" className="hover:underline">View faculty directory →</NavLink>
          </div>
        </div>

        {/* Card 2: Students */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Enrolled Students</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              🎓
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 mt-2">{stats.totalStudents}</p>
          <div className="mt-2 text-xs text-emerald-600 font-medium flex items-center gap-1">
            <NavLink to="/admin/students" className="hover:underline">Manage admissions →</NavLink>
          </div>
        </div>

        {/* Card 3: Classes & Batches */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Classes & Batches</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              🏫
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 mt-2">{stats.totalClasses}</p>
          <div className="mt-2 text-xs text-amber-600 font-medium flex items-center gap-1">
            <NavLink to="/admin/classes" className="hover:underline">Manage sections & batches →</NavLink>
          </div>
        </div>

        {/* Card 4: Examinations */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Exams</span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              📝
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 mt-2">{stats.activeExams}</p>
          <div className="mt-2 text-xs text-purple-600 font-medium flex items-center gap-1">
            <NavLink to="/admin/exams" className="hover:underline">View live assessments →</NavLink>
          </div>
        </div>
      </div>

      {/* Quick Launchpad & Institutional Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Institutional Hub Card */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>⚙️</span> Institutional Control Center
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure academic sessions, assign teachers to batches, monitor examination schedules, and export performance reports.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
            <NavLink
              to="/admin/teachers"
              className="p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition group"
            >
              <div className="font-semibold text-sm text-slate-800 group-hover:text-indigo-700 flex items-center justify-between">
                <span>Faculty Directory</span>
                <span>→</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Assign subjects, monitor workloads and reset teacher credentials.</p>
            </NavLink>

            <NavLink
              to="/admin/students"
              className="p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition group"
            >
              <div className="font-semibold text-sm text-slate-800 group-hover:text-emerald-700 flex items-center justify-between">
                <span>Student Admissions</span>
                <span>→</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Admit students, allocate roll numbers, and transfer between batches.</p>
            </NavLink>

            <NavLink
              to="/admin/classes"
              className="p-4 rounded-xl border border-slate-200 hover:border-amber-400 hover:bg-amber-50/30 transition group"
            >
              <div className="font-semibold text-sm text-slate-800 group-hover:text-amber-700 flex items-center justify-between">
                <span>Classes & Batches</span>
                <span>→</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Support for school classes (e.g. Class 10A) and coaching batches (e.g. NEET 2027).</p>
            </NavLink>

            <NavLink
              to="/admin/reports"
              className="p-4 rounded-xl border border-slate-200 hover:border-purple-400 hover:bg-purple-50/30 transition group"
            >
              <div className="font-semibold text-sm text-slate-800 group-hover:text-purple-700 flex items-center justify-between">
                <span>Institutional Reports</span>
                <span>→</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Class-wise pass rates, examination rankings, and attendance summaries.</p>
            </NavLink>
          </div>
        </div>

        {/* Institution Info & Settings Sidecard */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>🏛️</span> Institution Overview
            </h3>
            <div className="mt-4 space-y-3 text-xs text-slate-600">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Institution Name:</span>
                <span className="font-semibold text-slate-800">{institution?.name || 'EduQuest Global'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Tenant Code:</span>
                <span className="font-mono font-bold text-indigo-600">{institution?.code || 'EDUQUEST'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Institution Type:</span>
                <span className="capitalize font-semibold text-slate-800">{institution?.type || 'School'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Academic Session:</span>
                <span className="font-semibold text-slate-800">{institution?.academicSession || '2025-2026'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Data Isolation:</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active (Tenant Scoped)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <NavLink
              to="/admin/settings"
              className="w-full block text-center py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
            >
              Institution Settings & Branding
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
