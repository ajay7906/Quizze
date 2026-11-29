import React, { useState, useEffect } from 'react';
import { getAdminAcademics, createAdminClass, createAdminBatch, getAdminTeachers } from '../../api/adminApi';
import { toast } from 'react-toastify';

const AdminClassesBatches = () => {
  const [classes, setClasses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);

  // Form states
  const [classForm, setClassForm] = useState({
    name: '',
    gradeLevel: 'Secondary / High School',
    sectionNames: 'Section A, Section B',
    academicSession: '2025-2026'
  });

  const [batchForm, setBatchForm] = useState({
    name: '',
    code: '',
    description: '',
    subjects: 'Mathematics, Physics, Chemistry',
    mentorTeacher: '',
    academicSession: '2025-2026'
  });

  const fetchData = async () => {
    try {
      const [acadRes, teachRes] = await Promise.all([
        getAdminAcademics(),
        getAdminTeachers()
      ]);
      if (acadRes.success && acadRes.data) {
        setClasses(acadRes.data.classes || []);
        setBatches(acadRes.data.batches || []);
      }
      if (teachRes.success) {
        setTeachers(teachRes.data || []);
      }
    } catch (err) {
      toast.error('Failed to load academic structures: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      const sections = classForm.sectionNames
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .map(name => ({ name }));

      const res = await createAdminClass({
        name: classForm.name,
        gradeLevel: classForm.gradeLevel,
        sections,
        academicSession: classForm.academicSession
      });

      if (res.success) {
        toast.success(`Class '${classForm.name}' created successfully.`);
        setIsClassModalOpen(false);
        setClassForm({ name: '', gradeLevel: '', sectionNames: 'Section A, Section B', academicSession: '2025-2026' });
        fetchData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create class');
    }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    try {
      const res = await createAdminBatch(batchForm);
      if (res.success) {
        toast.success(`Coaching Batch '${batchForm.name}' created successfully.`);
        setIsBatchModalOpen(false);
        setBatchForm({ name: '', code: '', description: '', subjects: '', mentorTeacher: '', academicSession: '2025-2026' });
        fetchData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create batch');
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>🏫</span> Classes & Coaching Batches
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Organize institutional grades (e.g. Class 10, Class 12) and specialized coaching batches (e.g. NEET 2026, JEE Advanced).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsClassModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md transition"
          >
            + Create Class
          </button>
          <button
            onClick={() => setIsBatchModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm shadow-md transition"
          >
            + Create Batch
          </button>
        </div>
      </div>

      {/* SECTION 1: Standard School Classes */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span>📚</span> School Classes & Sections
          </h2>
          <span className="text-xs text-slate-400 font-semibold">{classes.length} Classes Configured</span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-slate-400 text-sm">Loading classes...</div>
        ) : classes.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
            No school classes configured yet. Click '+ Create Class' to add grades.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map((cls) => (
              <div key={cls._id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-black text-slate-900 text-lg">{cls.name}</h3>
                  <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold text-[10px]">
                    {cls.academicSession}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-3">{cls.gradeLevel || 'Standard Secondary'}</p>

                <div className="border-t border-slate-100 pt-3">
                  <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">Sections:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(cls.sections || []).map((sec, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs">
                        {sec.name} {sec.roomNumber && <span className="text-slate-400 font-normal">({sec.roomNumber})</span>}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: Coaching Batches */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span>⚡</span> Specialized Coaching Batches
          </h2>
          <span className="text-xs text-slate-400 font-semibold">{batches.length} Batches Configured</span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-slate-400 text-sm">Loading batches...</div>
        ) : batches.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
            No coaching batches configured. Click '+ Create Batch' to add test series cohorts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {batches.map((b) => (
              <div key={b._id} className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs hover:shadow-md transition">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-black text-slate-900 text-base">{b.name}</h3>
                  <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-mono font-bold text-[10px]">
                    {b.code || 'BATCH'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 mb-3">{b.description || 'Target entrance exam test series batch.'}</p>

                <div className="border-t border-slate-100 pt-3 space-y-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Subjects:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(b.subjects || []).map((sub, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>

                  {b.mentorTeacher && (
                    <p className="text-xs text-slate-600 pt-1">
                      <strong>Mentor:</strong> {b.mentorTeacher.name}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Class Modal */}
      {isClassModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100">
            <h2 className="text-lg font-black text-slate-900 mb-4">Create New Class / Grade</h2>
            <form onSubmit={handleCreateClass} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Class Name</label>
                <input
                  type="text"
                  required
                  value={classForm.name}
                  onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                  placeholder="e.g. Class 11, Grade 9"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Grade Level Description</label>
                <input
                  type="text"
                  value={classForm.gradeLevel}
                  onChange={(e) => setClassForm({ ...classForm, gradeLevel: e.target.value })}
                  placeholder="Senior Secondary / Science"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Sections <span className="font-normal text-slate-400 lowercase">(comma separated)</span>
                </label>
                <input
                  type="text"
                  value={classForm.sectionNames}
                  onChange={(e) => setClassForm({ ...classForm, sectionNames: e.target.value })}
                  placeholder="Section A, Section B"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsClassModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-md hover:bg-indigo-700"
                >
                  Create Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Batch Modal */}
      {isBatchModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100">
            <h2 className="text-lg font-black text-slate-900 mb-4">Create Coaching Batch</h2>
            <form onSubmit={handleCreateBatch} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Batch Name</label>
                <input
                  type="text"
                  required
                  value={batchForm.name}
                  onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                  placeholder="e.g. UPSC Prelims Crash, NEET 2027"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Batch Code</label>
                <input
                  type="text"
                  value={batchForm.code}
                  onChange={(e) => setBatchForm({ ...batchForm, code: e.target.value.toUpperCase() })}
                  placeholder="NEET-27"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm uppercase focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Subjects <span className="font-normal text-slate-400 lowercase">(comma separated)</span>
                </label>
                <input
                  type="text"
                  value={batchForm.subjects}
                  onChange={(e) => setBatchForm({ ...batchForm, subjects: e.target.value })}
                  placeholder="Physics, Chemistry, Biology"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Mentor Teacher</label>
                <select
                  value={batchForm.mentorTeacher}
                  onChange={(e) => setBatchForm({ ...batchForm, mentorTeacher: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                >
                  <option value="">Select Mentor Faculty</option>
                  {teachers.map((t) => (
                    <option key={t._id} value={t._id}>{t.name} ({t.email})</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsBatchModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs shadow-md hover:bg-purple-700"
                >
                  Create Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminClassesBatches;
