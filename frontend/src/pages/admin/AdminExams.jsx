import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { getAdminExams, scheduleAdminExam, toggleAdminExamStatus } from '../../api/adminApi';
import { toast } from 'react-toastify';

const AdminExams = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    subject: 'Mathematics',
    topic: 'Algebra & Geometry',
    difficulty: 'Intermediate',
    timeLimit: '60',
    passingScore: '40',
    negativeMarking: false,
    targetClasses: 'Class 10, Class 12',
    targetBatches: 'JEE 2026 Advanced Focus',
    description: 'Quarterly institutional assessment exam.'
  });

  const fetchExams = async () => {
    try {
      const res = await getAdminExams();
      if (res.success) setExams(res.data || []);
    } catch (err) {
      toast.error('Failed to load examinations: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await scheduleAdminExam(formData);
      if (res.success) {
        toast.success('Institutional examination scheduled successfully!');
        setIsModalOpen(false);
        setFormData({
          title: '',
          subject: 'Mathematics',
          topic: '',
          difficulty: 'Intermediate',
          timeLimit: '60',
          passingScore: '40',
          negativeMarking: false,
          targetClasses: '',
          targetBatches: '',
          description: ''
        });
        fetchExams();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to schedule exam');
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await toggleAdminExamStatus(id);
      if (res.success) {
        toast.success(res.message);
        fetchExams();
      }
    } catch (err) {
      toast.error(err.message || 'Toggle failed');
    }
  };

  const filteredExams = exams.filter(e =>
    (e.title || '').toLowerCase().includes(search.toLowerCase()) ||
    (e.subject || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>📝</span> Institutional Examinations & Assessments
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Schedule formal institutional examinations, configure passing scores and negative marking, and publish test papers.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span>+ Schedule Examination</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
        <span className="text-slate-400">🔍</span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by exam title or subject..."
          className="w-full text-xs sm:text-sm outline-none text-slate-800 placeholder-slate-400"
        />
        {search && (
          <button onClick={() => setSearch('')} className="text-xs text-slate-400 hover:text-slate-600">
            Clear
          </button>
        )}
      </div>

      {/* Examinations Cards Grid */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-sm">Loading examinations...</div>
      ) : filteredExams.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 text-sm">
          No examinations found. Click '+ Schedule Examination' to create institutional tests.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredExams.map((exam) => (
            <div key={exam._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-extrabold text-slate-900 text-base line-clamp-1">{exam.title}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    exam.isPublished !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {exam.isPublished !== false ? 'Published' : 'Draft'}
                  </span>
                </div>

                <p className="text-xs text-indigo-600 font-semibold mb-3">
                  {exam.subject} {exam.topic && `• ${exam.topic}`}
                </p>

                <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl mb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Difficulty:</span>
                    <span className="font-semibold">{exam.difficulty}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Time Limit:</span>
                    <span className="font-semibold">{exam.timeLimit ? `${exam.timeLimit} mins` : 'Untimed'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Passing Criteria:</span>
                    <span className="font-semibold">{exam.passingScore || 40}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Negative Marking:</span>
                    <span className="font-semibold">{exam.negativeMarking ? 'Enabled (-0.25)' : 'Disabled'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Questions:</span>
                    <span className="font-semibold text-indigo-700">{exam.questions?.length || 0} questions</span>
                  </div>
                </div>

                {exam.targetClasses && exam.targetClasses.length > 0 && (
                  <p className="text-[11px] text-slate-500 mb-3">
                    <strong>Classes:</strong> {exam.targetClasses.join(', ')}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleToggle(exam._id)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition"
                >
                  {exam.isPublished !== false ? 'Unpublish' : 'Publish'}
                </button>

                <NavLink
                  to={`/sharequiz/${exam._id}`}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs"
                >
                  Launch Live Exam →
                </NavLink>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Exam Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h2 className="text-lg font-black text-slate-900">Schedule Institutional Examination</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-xl">✕</button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Examination Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Midterm Physics Assessment, JEE Mock Exam #1"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Subject</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none font-medium"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="English">English</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Topic / Syllabus</label>
                  <input
                    type="text"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    placeholder="e.g. Kinematics & Laws of Motion"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Difficulty</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    value={formData.timeLimit}
                    onChange={(e) => setFormData({ ...formData, timeLimit: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Pass Score (%)</label>
                  <input
                    type="number"
                    value={formData.passingScore}
                    onChange={(e) => setFormData({ ...formData, passingScore: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Target Classes</label>
                  <input
                    type="text"
                    value={formData.targetClasses}
                    onChange={(e) => setFormData({ ...formData, targetClasses: e.target.value })}
                    placeholder="Class 10, Class 12"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Target Batches</label>
                  <input
                    type="text"
                    value={formData.targetBatches}
                    onChange={(e) => setFormData({ ...formData, targetBatches: e.target.value })}
                    placeholder="JEE 2026, NEET 2026"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="negMark"
                  checked={formData.negativeMarking}
                  onChange={(e) => setFormData({ ...formData, negativeMarking: e.target.checked })}
                  className="w-4 h-4 text-purple-600 rounded"
                />
                <label htmlFor="negMark" className="text-xs font-semibold text-slate-700">
                  Enable Negative Marking (-0.25 per incorrect answer)
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md"
                >
                  Schedule Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminExams;
