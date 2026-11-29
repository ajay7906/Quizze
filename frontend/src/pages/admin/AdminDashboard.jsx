import React, { useContext, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import { getAdminDashboardStats } from '../../api/adminApi';

const AdminDashboard = () => {
  const { user, institution } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalTeachers: 0,
    totalStudents: 0,
    totalClasses: 0,
    totalBatches: 0,
    totalExams: 0,
    recentStudents: [],
    recentExams: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getAdminDashboardStats();
        if (res.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-500">Loading Institution Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-medium backdrop-blur-sm mb-3">
              <span>🏛️ {institution?.name || 'EduQuest Global Academy'}</span>
              <span>•</span>
              <span className="font-mono text-indigo-200">Tenant: {institution?.code || 'EDUQUEST'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome, {user?.name || 'Administrator'}
            </h1>
            <p className="text-indigo-200 text-xs sm:text-sm mt-1 max-w-xl">
              Centralized Institution Management: Monitor faculty, student admissions, classes & batches, institutional exams, and overall performance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <NavLink
              to="/admin/teachers"
              className="px-4 py-2.5 rounded-xl bg-white text-indigo-800 font-bold text-xs sm:text-sm shadow-md hover:bg-indigo-50 transition"
            >
              + Add Faculty
            </NavLink>
            <NavLink
              to="/admin/students"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs sm:text-sm shadow-md hover:bg-indigo-700 transition"
            >
              + Admit Student
            </NavLink>
            <NavLink
              to="/admin/exams"
              className="px-4 py-2.5 rounded-xl bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 hover:bg-white/30 transition backdrop-blur-sm"
            >
              Schedule Exam
            </NavLink>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Card 1: Faculty */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Faculty</span>
            <span className="text-xl">👨‍🏫</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalTeachers}</p>
          <NavLink to="/admin/teachers" className="mt-2 text-xs text-indigo-600 font-semibold block hover:underline">
            Manage Teachers →
          </NavLink>
        </div>

        {/* Card 2: Students */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Students</span>
            <span className="text-xl">🎓</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalStudents}</p>
          <NavLink to="/admin/students" className="mt-2 text-xs text-emerald-600 font-semibold block hover:underline">
            Student Directory →
          </NavLink>
        </div>

        {/* Card 3: Classes */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Classes</span>
            <span className="text-xl">🏫</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalClasses}</p>
          <NavLink to="/admin/classes" className="mt-2 text-xs text-amber-600 font-semibold block hover:underline">
            View Classes →
          </NavLink>
        </div>

        {/* Card 4: Coaching Batches */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Batches</span>
            <span className="text-xl">⚡</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalBatches}</p>
          <NavLink to="/admin/classes" className="mt-2 text-xs text-rose-600 font-semibold block hover:underline">
            Coaching Batches →
          </NavLink>
        </div>

        {/* Card 5: Examinations */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Exams</span>
            <span className="text-xl">📝</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalExams}</p>
          <NavLink to="/admin/exams" className="mt-2 text-xs text-purple-600 font-semibold block hover:underline">
            Assessments Hub →
          </NavLink>
        </div>
      </div>

      {/* Main Grid: Recent Admissions & Recent Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Student Admissions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Student Admissions</h2>
              <p className="text-xs text-slate-500">Newly enrolled students in your institution</p>
            </div>
            <NavLink to="/admin/students" className="text-xs font-semibold text-indigo-600 hover:underline">
              View All
            </NavLink>
          </div>

          {stats.recentStudents && stats.recentStudents.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {stats.recentStudents.map((st) => (
                <div key={st._id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">
                      {st.name?.charAt(0) || 'S'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{st.name}</p>
                      <p className="text-xs text-slate-400 font-mono">
                        {st.studentProfile?.class || 'Class 10'} • Roll: {st.studentProfile?.rollNumber || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                    {st.studentProfile?.batch || 'Regular'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs">
              No recent admissions found. Click '+ Admit Student' above to add learners.
            </div>
          )}
        </div>

        {/* Recent Institutional Examinations */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Active & Recent Examinations</h2>
              <p className="text-xs text-slate-500">Tests and assessments conducted</p>
            </div>
            <NavLink to="/admin/exams" className="text-xs font-semibold text-indigo-600 hover:underline">
              Manage Exams
            </NavLink>
          </div>

          {stats.recentExams && stats.recentExams.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {stats.recentExams.map((ex) => (
                <div key={ex._id} className="py-3 flex items-center justify-between">
                  <div className="flex-1 min-w-0 pr-3">
                    <p className="text-sm font-semibold text-slate-800 truncate">{ex.title}</p>
                    <p className="text-xs text-slate-400">
                      {ex.subject} • {ex.difficulty} • By {ex.user?.name || 'Faculty'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {ex.status || 'Active'}
                    </span>
                    <NavLink
                      to={`/sharequiz/${ex._id}`}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                    >
                      View
                    </NavLink>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs">
              No exams scheduled yet. Click 'Schedule Exam' to create institutional tests.
            </div>
          )}
        </div>

      </div>

      {/* Institutional Management Hub Nav Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <NavLink
          to="/admin/teachers"
          className="p-5 bg-gradient-to-br from-indigo-50/60 to-white rounded-2xl border border-indigo-100 hover:shadow-md transition group"
        >
          <div className="text-2xl mb-2">👨‍🏫</div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition">Faculty Management</h3>
          <p className="text-xs text-slate-500 mt-1">Assign subjects, monitor workloads, and reset credentials.</p>
        </NavLink>

        <NavLink
          to="/admin/students"
          className="p-5 bg-gradient-to-br from-emerald-50/60 to-white rounded-2xl border border-emerald-100 hover:shadow-md transition group"
        >
          <div className="text-2xl mb-2">🎓</div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-600 transition">Student Admissions</h3>
          <p className="text-xs text-slate-500 mt-1">Enroll students, allocate roll numbers, and transfer batches.</p>
        </NavLink>

        <NavLink
          to="/admin/classes"
          className="p-5 bg-gradient-to-br from-amber-50/60 to-white rounded-2xl border border-amber-100 hover:shadow-md transition group"
        >
          <div className="text-2xl mb-2">🏫</div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-600 transition">Classes & Batches</h3>
          <p className="text-xs text-slate-500 mt-1">Configure school grades (Class 10) and coaching batches (NEET/JEE).</p>
        </NavLink>

        <NavLink
          to="/admin/reports"
          className="p-5 bg-gradient-to-br from-purple-50/60 to-white rounded-2xl border border-purple-100 hover:shadow-md transition group"
        >
          <div className="text-2xl mb-2">📊</div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-purple-600 transition">Institutional Analytics</h3>
          <p className="text-xs text-slate-500 mt-1">Pass rate analytics, batch comparisons, and attendance summaries.</p>
        </NavLink>
      </div>

    </div>
  );
};

export default AdminDashboard;
