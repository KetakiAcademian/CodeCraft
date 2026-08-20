import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Code2, ArrowRight, AlertCircle, Shield, User } from 'lucide-react';
import { Button, Input, Card, CardBody, ErrorState, ForgotPasswordModal } from '../components';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, adminLogin, isAuthenticated, user } = useAuth();

  const [loginRole, setLoginRole] = useState('student'); // 'student' | 'admin'
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);

  const handleSuccessReset = (email, newPassword) => {
    setFormData({ email, password: newPassword });
    setApiError('');
  };

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user?.role, navigate]);

  const handleRoleSelect = (role) => {
    setLoginRole(role);
    setApiError('');
    setErrors({});
    setFormData({ email: '', password: '' });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) {
      setApiError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      if (loginRole === 'admin') {
        const res = await adminLogin(formData.email, formData.password);
        if (res?.user?.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          setApiError('Access Denied: Your account is not registered as an administrator.');
        }
      } else {
        await login(formData.email, formData.password);
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setApiError(err.response?.data?.message || err.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans antialiased">
      <div className="w-full max-w-md space-y-6">
        
        {/* Brand Logo Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-indigo-600/20 text-indigo-400 rounded-2xl border border-indigo-500/30 shadow-xl shadow-indigo-500/10 mb-1">
            <Code2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
            Welcome to CodeCraft Platform
          </h1>
          <p className="text-xs text-slate-400">
            Select your login portal to access Practice Mode or Admin Control Center
          </p>
        </div>

        {/* Role Portal Selector Tabs */}
        <div className="grid grid-cols-2 p-1 bg-slate-900 border border-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => handleRoleSelect('student')}
            className={`py-2.5 px-4 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
              loginRole === 'student'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-4 h-4" /> Student Platform
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect('admin')}
            className={`py-2.5 px-4 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
              loginRole === 'admin'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shield className="w-4 h-4" /> Admin Control
          </button>
        </div>

        {/* Auth Form Card */}
        <Card className="shadow-2xl border-slate-800">
          <CardBody className="p-6 sm:p-8 space-y-5">
            {apiError && (
              <ErrorState
                icon={AlertCircle}
                title="Authentication Failed"
                message={apiError}
              />
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Email */}
              <Input
                label={loginRole === 'admin' ? 'Administrator Email' : 'Student Email Address'}
                type="email"
                name="email"
                icon={Mail}
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                required
              />

              {/* Password with Eye Toggle */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="block text-xs font-semibold text-slate-300">
                    Password <span className="text-rose-400">*</span>
                  </label>
                  {loginRole === 'student' && (
                    <button
                      type="button"
                      onClick={() => setIsForgotModalOpen(true)}
                      className="text-xs text-blue-400 hover:text-blue-300 font-semibold transition-colors focus:outline-none"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>

                <div className="relative flex items-center">
                  <div className="absolute left-3 text-slate-400 pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className={`
                      w-full bg-slate-900/90 text-slate-100 placeholder-slate-500 text-sm rounded-lg border
                      pl-9 pr-10 py-2 transition-colors duration-150 focus:outline-none focus:ring-1
                      ${errors.password
                        ? 'border-rose-500/80 focus:border-rose-500 focus:ring-rose-500'
                        : 'border-slate-800 focus:border-blue-500 focus:ring-blue-500'
                      }
                    `}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-slate-400 hover:text-slate-200 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {errors.password && (
                  <p className="text-xs text-rose-400 font-medium">{errors.password}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className={`w-full font-semibold shadow-lg mt-2 ${
                  loginRole === 'admin' ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 hover:from-amber-400 hover:to-orange-500' : 'bg-blue-600 hover:bg-blue-500'
                }`}
                isLoading={isSubmitting}
                icon={ArrowRight}
                iconPosition="right"
              >
                {loginRole === 'admin' ? 'Log In to Admin Dashboard' : 'Log In to Student Platform'}
              </Button>
            </form>

            {loginRole !== 'admin' && (
              <div className="border-t border-slate-800/80 pt-4 text-center text-xs text-slate-400">
                Don't have an account?{' '}
                <Link to="/register" className="font-semibold text-blue-400 hover:text-blue-300 transition-colors">
                  Create a student account
                </Link>
              </div>
            )}
          </CardBody>
        </Card>

        <ForgotPasswordModal
          isOpen={isForgotModalOpen}
          onClose={() => setIsForgotModalOpen(false)}
          initialEmail={formData.email}
          onSuccessReset={handleSuccessReset}
        />
      </div>
    </div>
  );
}

export default LoginPage;
