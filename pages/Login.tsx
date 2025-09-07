
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import { COMPANY_INFO } from '../constants';

const Login: React.FC = () => {
  const [email, setEmail] = useState('admin@almubeen.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // This is a mock authentication. In a real app, you'd call an API.
    if (email === 'admin@almubeen.com' && password === 'admin123') {
      const adminUser: User = { id: 1, name: 'Admin User', email: 'admin@almubeen.com', phone: '1234567890', role: 'Admin' };
      login(adminUser);
    } else if (email === 'manager@almubeen.com' && password === 'manager123') {
      const managerUser: User = { id: 2, name: 'Manager User', email: 'manager@almubeen.com', phone: '0987654321', role: 'Manager' };
      login(managerUser);
    } else {
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
            <img src={COMPANY_INFO.logoUrl} alt="Company Logo" className="w-24 h-24 mx-auto mb-4"/>
            <h1 className="text-3xl font-bold text-gray-800">{COMPANY_INFO.name}</h1>
            <p className="text-gray-500">Please sign in to continue</p>
        </div>
        <form onSubmit={handleLogin}>
          {error && <p className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</p>}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline w-full transition duration-300"
            >
              Sign In
            </button>
          </div>
           <div className="mt-4 text-center text-sm text-gray-600">
            <p>Admin: admin@almubeen.com / admin123</p>
            <p>Manager: manager@almubeen.com / manager123</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
