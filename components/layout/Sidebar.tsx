
import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
}

const navItems = [
    { name: 'Dashboard', path: '/', icon: 'home', roles: ['Admin', 'Manager'] },
    { name: 'Customers', path: '/customers', icon: 'users', roles: ['Admin', 'Manager'] },
    { name: 'Products', path: '/products', icon: 'package', roles: ['Admin', 'Manager'] },
    { name: 'Create Invoice', path: '/invoices/new', icon: 'file-plus', roles: ['Admin', 'Manager'] },
    { name: 'Invoice History', path: '/invoices/history', icon: 'list', roles: ['Admin', 'Manager'] },
    { name: 'Reports', path: '/reports', icon: 'file-text', roles: ['Admin', 'Manager'] },
    { name: 'Analytics', path: '/analytics', icon: 'bar-chart-2', roles: ['Admin', 'Manager'] },
    { name: 'Manage Users', path: '/users', icon: 'user-check', roles: ['Admin'] },
    { name: 'Settings', path: '/settings', icon: 'settings', roles: ['Admin'] },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setOpen }) => {
    const { user } = useAuth();
    
    useEffect(() => {
        if (window.feather) {
            window.feather.replace();
        }
    }, [isOpen]);

    const userHasRole = (roles: string[]) => user && roles.includes(user.role);

    return (
        <aside className={`fixed top-0 left-0 z-40 w-64 h-screen bg-gray-800 text-white flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="p-6 text-center border-b border-gray-700">
                <h2 className="text-2xl font-semibold">AL MUBEEN</h2>
                <p className="text-sm text-gray-400">Billing Software</p>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2">
                {navItems.map((item) => (
                    userHasRole(item.roles) && (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) => 
                                `flex items-center px-4 py-3 rounded-lg transition-colors duration-200 hover:bg-gray-700 ${
                                isActive ? 'bg-blue-600 text-white' : 'text-gray-300'
                            }`
                            }
                        >
                            <i data-feather={item.icon} className="w-5 h-5 mr-3"></i>
                            <span>{item.name}</span>
                        </NavLink>
                    )
                ))}
            </nav>
            <div className="p-4 border-t border-gray-700 text-center text-xs text-gray-500">
                &copy; {new Date().getFullYear()} AL MUBEEN ELECTRICAL
            </div>
        </aside>
    );
};

export default Sidebar;
