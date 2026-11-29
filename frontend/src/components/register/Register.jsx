import React, { useContext, useState } from 'react';
import { registerUser, loginUser, registerInstitution } from '../../api/auth';
import { ToastContainer, toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import { ColorRing } from 'react-loader-spinner';

const Register = () => {
  // Tabs: 'login' | 'teacher_register' | 'institution_register'
  const [activeTab, setActiveTab] = useState('login');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  // Form states
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    institutionCode: ''
  });

  const [teacherData, setTeacherData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    institutionCode: ''
  });

  const [institutionData, setInstitutionData] = useState({
    institutionName: '',
    institutionCode: '',
    institutionType: 'school',
    adminName: '',
    adminEmail: '',
    adminPassword: '',
    confirmPassword: '',
    phone: ''
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginData.email || !loginData.password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await loginUser(loginData);
      if (response.success) {
        toast.success(`Welcome back, ${response.name || 'User'}!`);
        login(response);
        // Route according to role
        if (response.role === 'admin') {
          navigate('/admin');
        } else if (response.role === 'student') {
          navigate('/student');
        } else {
          navigate('/');
        }
      } else {
        toast.error(response.errorMessage || 'Invalid credentials');
      }
    } catch (err) {
      toast.error(err.errorMessage || err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTeacherSubmit = async (e) => {
    e.preventDefault();
    if (!teacherData.name || !teacherData.email || !teacherData.password) {
      toast.error('Please fill in all required fields.');
      return;
    }
    if (teacherData.password !== teacherData.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await registerUser({
        name: teacherData.name,
        email: teacherData.email,
        password: teacherData.password,
        confirmPassword: teacherData.confirmPassword,
        role: 'teacher',
        institutionCode: teacherData.institutionCode
      });

      if (response.success) {
        toast.success('Registration successful! Please log in.');
        setLoginData((prev) => ({ ...prev, email: teacherData.email }));
        setActiveTab('login');
      } else {
        toast.error(response.errorMessage || 'Registration failed');
      }
    } catch (err) {
      toast.error(err.errorMessage || err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInstitutionSubmit = async (e) => {
    e.preventDefault();
    if (
      !institutionData.institutionName ||
      !institutionData.institutionCode ||
      !institutionData.adminName ||
      !institutionData.adminEmail ||
      !institutionData.adminPassword
    ) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (institutionData.adminPassword !== institutionData.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await registerInstitution(institutionData);
      if (response.success) {
        toast.success(`Institution '${institutionData.institutionName}' registered successfully!`);
        login(response);
        navigate('/admin');
      } else {
        toast.error(response.errorMessage || 'Registration failed');
      }
    } catch (err) {
      toast.error(err.errorMessage || err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-xl bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
        
        {/* Header / Brand */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 p-8 text-center text-white relative">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm shadow-inner mb-3">
            <span className="text-3xl font-black tracking-wider">Q</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Quizze Education Suite</h1>
          <p className="text-indigo-100 text-sm mt-1">
            Complete Educational Management, Examination & Learning Ecosystem
          </p>

          {/* Quick Demo Pill */}
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-white/15 rounded-full text-xs text-indigo-100 border border-white/20">
            <span>✨ Multi-Institution Enabled</span>
            <span>•</span>
            <span>Role-Based Access</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 bg-gray-50/80 p-1.5 gap-1">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 ${
              activeTab === 'login'
                ? 'bg-white text-indigo-700 shadow-sm border border-gray-200'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setActiveTab('teacher_register')}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 ${
              activeTab === 'teacher_register'
                ? 'bg-white text-indigo-700 shadow-sm border border-gray-200'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Educator Sign Up
          </button>
          <button
            onClick={() => setActiveTab('institution_register')}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 ${
              activeTab === 'institution_register'
                ? 'bg-white text-indigo-700 shadow-sm border border-gray-200'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Register Institution
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 sm:p-8">

          {/* 1. LOGIN TAB */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  placeholder="name@institution.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition text-sm text-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition text-sm text-gray-800"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Institution Code <span className="text-gray-400 font-normal lowercase">(optional)</span>
                  </label>
                  <span className="text-xs text-indigo-600 font-medium">Default: EDUQUEST</span>
                </div>
                <input
                  type="text"
                  value={loginData.institutionCode}
                  onChange={(e) => setLoginData({ ...loginData, institutionCode: e.target.value.toUpperCase() })}
                  placeholder="e.g. EDUQUEST or DPS-DELHI"
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm text-gray-800 uppercase"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-md hover:from-indigo-700 hover:to-purple-700 focus:ring-2 focus:ring-indigo-500 transition duration-150 flex items-center justify-center disabled:opacity-70"
              >
                {isLoading ? (
                  <ColorRing visible={true} height="26" width="26" colors={['#fff', '#fff', '#fff', '#fff', '#fff']} />
                ) : (
                  'Sign In to Dashboard'
                )}
              </button>

              {/* Quick Credentials Helper */}
              <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1">
                <p className="font-semibold text-slate-800">Quick Test Credentials:</p>
                <p>• <strong>Institution Admin:</strong> <code className="bg-slate-200 px-1 py-0.5 rounded">admin@eduquest.com</code> / <code className="bg-slate-200 px-1 py-0.5 rounded">adminpassword123</code></p>
                <p>• <strong>Teachers & Students:</strong> Use your registered credentials.</p>
              </div>
            </form>
          )}

          {/* 2. TEACHER REGISTRATION TAB */}
          {activeTab === 'teacher_register' && (
            <form onSubmit={handleTeacherSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={teacherData.name}
                  onChange={(e) => setTeacherData({ ...teacherData, name: e.target.value })}
                  placeholder="Dr. Sarah Jenkins"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Official Email</label>
                <input
                  type="email"
                  required
                  value={teacherData.email}
                  onChange={(e) => setTeacherData({ ...teacherData, email: e.target.value })}
                  placeholder="teacher@school.edu"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Password</label>
                  <input
                    type="password"
                    required
                    value={teacherData.password}
                    onChange={(e) => setTeacherData({ ...teacherData, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={teacherData.confirmPassword}
                    onChange={(e) => setTeacherData({ ...teacherData, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Institution Code <span className="text-gray-400 font-normal lowercase">(Optional - Defaults to EDUQUEST)</span>
                </label>
                <input
                  type="text"
                  value={teacherData.institutionCode}
                  onChange={(e) => setTeacherData({ ...teacherData, institutionCode: e.target.value.toUpperCase() })}
                  placeholder="e.g. EDUQUEST"
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm uppercase"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-md hover:from-indigo-700 hover:to-purple-700 transition duration-150 flex items-center justify-center disabled:opacity-70"
              >
                {isLoading ? (
                  <ColorRing visible={true} height="26" width="26" colors={['#fff', '#fff', '#fff', '#fff', '#fff']} />
                ) : (
                  'Register as Educator'
                )}
              </button>
            </form>
          )}

          {/* 3. INSTITUTION REGISTRATION TAB */}
          {activeTab === 'institution_register' && (
            <form onSubmit={handleInstitutionSubmit} className="space-y-4">
              <div className="bg-indigo-50/70 p-3 rounded-xl border border-indigo-100 text-xs text-indigo-800">
                Register your school, coaching institute, or tuition academy to manage faculty, students, exams, and attendance in your private tenant.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Institution Name</label>
                  <input
                    type="text"
                    required
                    value={institutionData.institutionName}
                    onChange={(e) => setInstitutionData({ ...institutionData, institutionName: e.target.value })}
                    placeholder="St. Xavier's Academy"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Unique Code / Slug</label>
                  <input
                    type="text"
                    required
                    value={institutionData.institutionCode}
                    onChange={(e) => setInstitutionData({ ...institutionData, institutionCode: e.target.value.toUpperCase() })}
                    placeholder="SXA-2025"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Institution Type</label>
                  <select
                    value={institutionData.institutionType}
                    onChange={(e) => setInstitutionData({ ...institutionData, institutionType: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm bg-white"
                  >
                    <option value="school">School / K-12</option>
                    <option value="coaching">Coaching Institute (NEET / JEE / UPSC)</option>
                    <option value="tuition">Tuition / Learning Centre</option>
                    <option value="college">College / University</option>
                    <option value="other">Independent Academy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Contact Phone</label>
                  <input
                    type="text"
                    value={institutionData.phone}
                    onChange={(e) => setInstitutionData({ ...institutionData, phone: e.target.value })}
                    placeholder="+1 555-019-2834"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2">Primary Administrator Account</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Principal / Admin Name</label>
                    <input
                      type="text"
                      required
                      value={institutionData.adminName}
                      onChange={(e) => setInstitutionData({ ...institutionData, adminName: e.target.value })}
                      placeholder="Principal John Doe"
                      className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Admin Email</label>
                    <input
                      type="email"
                      required
                      value={institutionData.adminEmail}
                      onChange={(e) => setInstitutionData({ ...institutionData, adminEmail: e.target.value })}
                      placeholder="principal@academy.org"
                      className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={institutionData.adminPassword}
                      onChange={(e) => setInstitutionData({ ...institutionData, adminPassword: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Confirm Password</label>
                    <input
                      type="password"
                      required
                      value={institutionData.confirmPassword}
                      onChange={(e) => setInstitutionData({ ...institutionData, confirmPassword: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold shadow-md hover:from-purple-700 hover:to-indigo-700 transition duration-150 flex items-center justify-center disabled:opacity-70"
              >
                {isLoading ? (
                  <ColorRing visible={true} height="26" width="26" colors={['#fff', '#fff', '#fff', '#fff', '#fff']} />
                ) : (
                  'Launch & Setup Institution'
                )}
              </button>
            </form>
          )}

        </div>

      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
    </div>
  );
};

export default Register;
