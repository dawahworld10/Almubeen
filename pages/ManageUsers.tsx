
import React, { useState, useEffect } from 'react';
import { getUsers, addUser, updateUser, deleteUser as apiDeleteUser } from '../services/api';
import { User } from '../types';

const UserModal: React.FC<{ user: Partial<User> | null, onClose: () => void, onSave: (user: User) => void }> = ({ user, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<User>>({ name: '', email: '', phone: '', role: 'Manager' });

    useEffect(() => {
        if (user) {
            setFormData(user);
        } else {
            setFormData({ name: '', email: '', phone: '', role: 'Manager' });
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as User);
    };

    if (!user) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6">{formData.id ? 'Edit User' : 'Add New User'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="name" value={formData.name} onChange={handleChange} placeholder="Name" className="p-2 border rounded w-full" required />
                    <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Email" className="p-2 border rounded w-full" required />
                    <input name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone" className="p-2 border rounded w-full" required />
                    <select name="role" value={formData.role} onChange={handleChange} className="p-2 border rounded w-full">
                        <option value="Manager">Manager</option>
                        <option value="Admin">Admin</option>
                    </select>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded">Cancel</button>
                        <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">{formData.id ? 'Update' : 'Save'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const ManageUsers: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);

    useEffect(() => {
        fetchUsers();
    }, []);
    
    useEffect(() => {
        if(window.feather) window.feather.replace();
    }, [users]);

    const fetchUsers = async () => {
        setUsers(await getUsers());
    };

    const handleSave = async (user: User) => {
        if (user.id) {
            await updateUser(user);
        } else {
            await addUser(user);
        }
        fetchUsers();
        setEditingUser(null);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            await apiDeleteUser(id);
            fetchUsers();
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Manage Users</h1>
                <button onClick={() => setEditingUser({})} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition duration-300">
                    <i data-feather="plus" className="w-5 h-5 mr-2"></i> Add User
                </button>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3">Name</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Phone</th>
                                <th className="p-3">Role</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">{user.name}</td>
                                    <td className="p-3">{user.email}</td>
                                    <td className="p-3">{user.phone}</td>
                                    <td className="p-3"><span className={`px-2 py-1 text-xs rounded-full ${user.role === 'Admin' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>{user.role}</span></td>
                                    <td className="p-3">
                                        <button onClick={() => setEditingUser(user)} className="text-blue-500 hover:text-blue-700 mr-4"><i data-feather="edit-2" className="w-5 h-5"></i></button>
                                        <button onClick={() => handleDelete(user.id)} className="text-red-500 hover:text-red-700"><i data-feather="trash-2" className="w-5 h-5"></i></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <UserModal user={editingUser} onClose={() => setEditingUser(null)} onSave={handleSave} />
        </div>
    );
};

export default ManageUsers;
