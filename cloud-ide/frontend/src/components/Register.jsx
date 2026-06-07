import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Terminal, Lock, Mail, User } from 'lucide-react';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post('http://localhost:5001/api/auth/register', { username, email, password });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-themeBase text-themeText relative overflow-hidden transition-colors duration-500">
      {/* Background Mesh */}
      <div className="absolute inset-0 bg-mesh opacity-30 pointer-events-none" />

      {/* Register Card */}
      <div className="relative z-10 w-full max-w-md p-8 glass-card rounded-2xl shadow-premium border border-themeBorder transition-all duration-300">
        <div className="flex flex-col items-center mb-8">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 mb-4 shadow-lg shadow-blue-500/20 animate-float">
            <Terminal size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gradient">
            Create Account
          </h2>
          <p className="text-themeTextSecondary text-sm mt-1">Join your Cloud IDE workspace</p>
        </div>

        {error && (
          <p className="text-rose-400 mb-6 text-sm text-center bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative group">
            <User
              className="absolute left-3.5 top-3.5 text-themeTextSecondary group-focus-within:text-themeAccentBlue transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder="Username"
              className="w-full pl-11 pr-4 py-3 bg-themeInput border border-themeInputBorder rounded-xl focus:outline-none focus:border-themeAccentBlue focus:ring-1 focus:ring-themeAccentBlue text-themeText transition-all placeholder:text-themeTextSecondary/40"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="relative group">
            <Mail
              className="absolute left-3.5 top-3.5 text-themeTextSecondary group-focus-within:text-themeAccentBlue transition-colors"
              size={18}
            />
            <input
              type="email"
              placeholder="Email address"
              className="w-full pl-11 pr-4 py-3 bg-themeInput border border-themeInputBorder rounded-xl focus:outline-none focus:border-themeAccentBlue focus:ring-1 focus:ring-themeAccentBlue text-themeText transition-all placeholder:text-themeTextSecondary/40"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="relative group">
            <Lock
              className="absolute left-3.5 top-3.5 text-themeTextSecondary group-focus-within:text-themeAccentBlue transition-colors"
              size={18}
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full pl-11 pr-4 py-3 bg-themeInput border border-themeInputBorder rounded-xl focus:outline-none focus:border-themeAccentBlue focus:ring-1 focus:ring-themeAccentBlue text-themeText transition-all placeholder:text-themeTextSecondary/40"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 btn-gradient disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-themeTextSecondary">
          Already have an account?{' '}
          <Link to="/login" className="text-themeAccentBlue hover:underline font-semibold transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
