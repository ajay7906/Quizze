import React, { useState, useEffect, useContext } from 'react';
import { getAdminSettings, updateAdminSettings } from '../../api/adminApi';
import AuthContext from '../../context/AuthContext';
import { toast } from 'react-toastify';

const AdminSettings = () => {
  const { institution: authInst, login } = useContext(AuthContext);
  const [settings, setSettings] = useState({
    name: '',
    code: '',
    type: 'school',
    tagline: '',
    academicSession: '2025-2026',
    contact: {
      email: '',
      phone: '',
      address: '',
      website: ''
    },
    settings: {
      gradingScale: 'percentage',
      allowStudentAIPractice: true,
      allowStudentSelfRegistration: false,
      defaultPassPercentage: 40
    }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await getAdminSettings();
        if (res.success && res.data) {
          setSettings({
            name: res.data.name || '',
            code: res.data.code || '',
            type: res.data.type || 'school',
            tagline: res.data.tagline || '',
            academicSession: res.data.academicSession || '2025-2026',
            contact: {
              email: res.data.contact?.email || '',
              phone: res.data.contact?.phone || '',
              address: res.data.contact?.address || '',
              website: res.data.contact?.website || ''
            },
            settings: {
              gradingScale: res.data.settings?.gradingScale || 'percentage',
              allowStudentAIPractice: res.data.settings?.allowStudentAIPractice !== false,
              allowStudentSelfRegistration: Boolean(res.data.settings?.allowStudentSelfRegistration),
              defaultPassPercentage: res.data.settings?.defaultPassPercentage || 40
            }
          });
        }
      } catch (err) {
        toast.error('Failed to load institution settings: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateAdminSettings(settings);
      if (res.success) {
        toast.success('Institution settings & branding saved successfully!');
        if (res.data) {
          // Update local context
          login({ institution: res.data });
        }
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-500">Loading Settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span>⚙️</span> Institution Profile & Global Configuration
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Customize your institution's profile, contact details, academic session, examination rules, and AI practice privileges.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: General Profile */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <span>🏛️</span> Institution Identity
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Institution Name</label>
              <input
                type="text"
                required
                value={settings.name}
                onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                Tenant Code <span className="font-normal text-slate-400 lowercase">(read-only)</span>
              </label>
              <input
                type="text"
                disabled
                value={settings.code}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm text-slate-500 outline-none cursor-not-allowed uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Institution Type</label>
              <select
                value={settings.type}
                onChange={(e) => setSettings({ ...settings, type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none font-medium"
              >
                <option value="school">School / K-12</option>
                <option value="coaching">Coaching Centre (NEET / JEE / Entrance)</option>
                <option value="tuition">Tuition / Learning Academy</option>
                <option value="college">College / University</option>
                <option value="institute">Independent Institute</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Active Academic Session</label>
              <input
                type="text"
                value={settings.academicSession}
                onChange={(e) => setSettings({ ...settings, academicSession: e.target.value })}
                placeholder="2025-2026"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Tagline / Motto</label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              placeholder="Excellence in Education & Leadership"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        {/* Section 2: Contact Information */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <span>📍</span> Campus & Contact Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Official Email</label>
              <input
                type="email"
                value={settings.contact.email}
                onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, email: e.target.value } })}
                placeholder="contact@institution.edu"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Official Phone</label>
              <input
                type="text"
                value={settings.contact.phone}
                onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, phone: e.target.value } })}
                placeholder="+1 (555) 019-2834"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Campus Address</label>
            <input
              type="text"
              value={settings.contact.address}
              onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, address: e.target.value } })}
              placeholder="100 Education Blvd, Academic City"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        {/* Section 3: Academic & AI Policies */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <span>🤖</span> Academic & AI Privileges
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Default Pass Percentage (%)</label>
              <input
                type="number"
                value={settings.settings.defaultPassPercentage}
                onChange={(e) => setSettings({ ...settings, settings: { ...settings.settings, defaultPassPercentage: parseInt(e.target.value || '40') } })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Grading System</label>
              <select
                value={settings.settings.gradingScale}
                onChange={(e) => setSettings({ ...settings, settings: { ...settings.settings, gradingScale: e.target.value } })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none font-medium"
              >
                <option value="percentage">Percentage (0 - 100%)</option>
                <option value="gpa">GPA Scale (1.0 - 4.0)</option>
                <option value="letter">Letter Grades (A, B, C, D, F)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.settings.allowStudentAIPractice}
                onChange={(e) => setSettings({ ...settings, settings: { ...settings.settings, allowStudentAIPractice: e.target.checked } })}
                className="w-4 h-4 text-indigo-600 rounded"
              />
              <div>
                <p className="text-xs font-bold text-slate-800">Enable AI Practice Arena for Students</p>
                <p className="text-[11px] text-slate-400">Allows enrolled students to generate practice questions adaptively via AI.</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.settings.allowStudentSelfRegistration}
                onChange={(e) => setSettings({ ...settings, settings: { ...settings.settings, allowStudentSelfRegistration: e.target.checked } })}
                className="w-4 h-4 text-indigo-600 rounded"
              />
              <div>
                <p className="text-xs font-bold text-slate-800">Allow Student Self-Registration</p>
                <p className="text-[11px] text-slate-400">Permits students to register using the institution code without prior admin upload.</p>
              </div>
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-sm shadow-md transition disabled:opacity-70"
          >
            {saving ? 'Saving Changes...' : 'Save Settings & Branding'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default AdminSettings;
