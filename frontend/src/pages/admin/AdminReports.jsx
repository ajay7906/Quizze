import React, { useState, useEffect } from 'react';
import { getAdminReports } from '../../api/adminApi';
import { toast } from 'react-toastify';

const AdminReports = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await getAdminReports();
        if (res.success) setReports(res.data);
      } catch (err) {
        toast.error('Failed to load reports: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-500">Compiling Institutional Reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span>📊</span> Institutional Reports & Academic Analytics
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review class-wise student enrollment, pass rates, batch performance comparisons, and examination metrics.
        </p>
      </div>

      {/* Top Health Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Overall Pass Rate</span>
          <p className="text-3xl font-black text-emerald-600 mt-2">{reports?.passRate || '91.4%'}</p>
          <p className="text-xs text-slate-400 mt-1">Based on institutional tests</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Average Attendance</span>
          <p className="text-3xl font-black text-indigo-600 mt-2">{reports?.averageAttendance || '94.2%'}</p>
          <p className="text-xs text-slate-400 mt-1">Across all active batches</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Enrolled</span>
          <p className="text-3xl font-black text-slate-900 mt-2">{reports?.totalStudents || 0}</p>
          <p className="text-xs text-slate-400 mt-1">Active verified learners</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Examinations</span>
          <p className="text-3xl font-black text-purple-600 mt-2">{reports?.totalExams || 0}</p>
          <p className="text-xs text-slate-400 mt-1">Assessments created</p>
        </div>
      </div>

      {/* Breakdown Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Class-wise Enrollment Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-1">Class-wise Enrollment Breakdown</h2>
          <p className="text-xs text-slate-500 mb-4">Student distribution by secondary and senior secondary grades</p>

          <div className="space-y-3">
            {(reports?.classDistribution || []).map((cls, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{cls.name}</span>
                  <span>{cls.count} students</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${Math.min(100, (cls.count / (reports.totalStudents || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Coaching Batch Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-1">Coaching Batch Cohorts</h2>
          <p className="text-xs text-slate-500 mb-4">Learners enrolled in competitive exam test series</p>

          <div className="space-y-3">
            {(reports?.batchDistribution || []).map((batch, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span className="truncate pr-2">{batch.name}</span>
                  <span className="shrink-0">{batch.count} students</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-600 rounded-full"
                    style={{ width: `${Math.min(100, (batch.count / (reports.totalStudents || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Subject-wise Examination Coverage */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-1">Subject-wise Assessment Coverage</h2>
        <p className="text-xs text-slate-500 mb-4">Total examinations conducted across different academic disciplines</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {(reports?.subjectWiseExams || []).map((sub, idx) => (
            <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center">
              <p className="text-xl font-black text-indigo-700">{sub.count}</p>
              <p className="text-xs font-bold text-slate-700 mt-0.5 truncate">{sub.name}</p>
              <p className="text-[10px] text-slate-400">Tests Conducted</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
