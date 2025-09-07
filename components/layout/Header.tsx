
import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { COMPANY_INFO } from '../../constants';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white shadow-md p-4 flex justify-between items-center">
      <div className="flex items-center">
        <button onClick={onMenuClick} className="text-gray-600 focus:outline-none lg:hidden">
          <i data-feather="menu" className="w-6 h-6"></i>
        </button>
        <div className="ml-4">
            <h1 className="text-xl font-bold text-gray-800">{COMPANY_INFO.name}</h1>
            <p className="text-xs text-gray-500">{COMPANY_INFO.address}</p>
            <p className="text-xs text-gray-500">Mobile: {COMPANY_INFO.phone}</p>
        </div>
      </div>
      <div className="flex items-center">
        <div className="mr-4 text-right">
          <p className="font-semibold text-gray-700">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300 flex items-center"
        >
          <i data-feather="log-out" className="w-4 h-4 mr-2"></i>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
