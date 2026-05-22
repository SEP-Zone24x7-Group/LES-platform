import React, { useState } from 'react';
import { Building2, ShieldCheck, Lock, User, LogIn, ArrowRight } from 'lucide-react';

const adminUsers = [
  { username: 'admin', password: 'password' }
];

const customerUsers = [
  { username: 'customer', password: 'password' }
];

function App() {
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [username, setUsername] = useState('customer');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Set default values when role changes to make testing easier
  const handleRoleChange = (newRole: 'customer' | 'admin') => {
    setRole(newRole);
    setUsername(newRole === 'admin' ? 'admin' : 'customer');
    setPassword('password');
    setError('');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      let isAuthenticated = false;

      if (role === 'admin') {
        isAuthenticated = adminUsers.some(u => u.username === username && u.password === password);
      } else {
        isAuthenticated = customerUsers.some(u => u.username === username && u.password === password);
      }

      if (isAuthenticated) {
        if (role === 'admin') {
          window.location.href = 'http://localhost:3001/admin';
        } else {
          window.location.href = 'http://localhost:3002/portal/dashboard';
        }
      } else {
        setError('Invalid username or password');
        setLoading(false);
      }
    }, 600); // Simulate network request
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-100 blur-3xl opacity-50 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-100 blur-3xl opacity-50 pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="bg-blue-600 p-3 rounded-xl shadow-lg shadow-blue-600/20">
            <ShieldCheck className="h-8 w-8 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Welcome to LES Platform
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Sign in to access your portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200/50 sm:rounded-2xl sm:px-10 border border-slate-100">
          
          <div className="mb-8">
            <label className="text-sm font-medium text-slate-700 block mb-3">Select your portal</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRoleChange('customer')}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all duration-200 ${
                  role === 'customer' 
                    ? 'border-blue-600 bg-blue-50/50 text-blue-700 font-medium' 
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Building2 className={`w-4 h-4 ${role === 'customer' ? 'text-blue-600' : 'text-slate-400'}`} />
                Customer
              </button>
              
              <button
                type="button"
                onClick={() => handleRoleChange('admin')}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all duration-200 ${
                  role === 'admin' 
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-medium' 
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Lock className={`w-4 h-4 ${role === 'admin' ? 'text-indigo-600' : 'text-slate-400'}`} />
                Admin
              </button>
            </div>
          </div>

          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow text-sm placeholder:text-slate-400"
                  placeholder="Enter username"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow text-sm placeholder:text-slate-400"
                  placeholder="Enter password"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 flex items-center gap-2 text-sm text-red-600">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
          
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500 text-xs uppercase tracking-wider">Testing Credentials</span>
              </div>
            </div>
            
            <div className="mt-6 grid grid-cols-2 gap-4 text-xs text-slate-500 text-center">
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                <span className="font-semibold text-slate-700 block mb-1">Customer</span>
                u: customer<br/>
                p: password
              </div>
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                <span className="font-semibold text-slate-700 block mb-1">Admin</span>
                u: admin<br/>
                p: password
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
