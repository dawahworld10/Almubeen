
import React, { useState, useEffect } from 'react';
import { getCustomers, addCustomer, updateCustomer, deleteCustomer } from '../services/api';
import { Customer } from '../types';

const CustomerModal: React.FC<{ customer: Partial<Customer> | null, onClose: () => void, onSave: (customer: Customer) => void }> = ({ customer, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<Customer>>({ name: '', email: '', phone: '', address: '', gst_no: '' });

    useEffect(() => {
        if (customer) {
            setFormData(customer);
        } else {
            setFormData({ name: '', email: '', phone: '', address: '', gst_no: '' });
        }
    }, [customer]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as Customer);
    };

    if (!customer) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6">{formData.id ? 'Edit Customer' : 'Add New Customer'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <input name="name" value={formData.name} onChange={handleChange} placeholder="Name" className="p-2 border rounded" required />
                        <input name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone" className="p-2 border rounded" required />
                        <input name="email" value={formData.email} onChange={handleChange} placeholder="Email" className="p-2 border rounded" />
                        <input name="gst_no" value={formData.gst_no} onChange={handleChange} placeholder="GST No." className="p-2 border rounded" />
                    </div>
                    <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Address" className="p-2 border rounded w-full mb-6" />
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded">Cancel</button>
                        <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">{formData.id ? 'Update' : 'Save'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const Customers: React.FC = () => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingCustomer, setEditingCustomer] = useState<Partial<Customer> | null>(null);

    useEffect(() => {
        fetchCustomers();
    }, []);
    
    useEffect(() => {
        if(window.feather) window.feather.replace();
    }, [customers]);

    const fetchCustomers = async () => {
        const data = await getCustomers();
        setCustomers(data);
    };

    const handleSave = async (customer: Customer) => {
        if (customer.id) {
            await updateCustomer(customer);
        } else {
            await addCustomer(customer);
        }
        fetchCustomers();
        setEditingCustomer(null);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            await deleteCustomer(id);
            fetchCustomers();
        }
    };

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Customers</h1>
                <button onClick={() => setEditingCustomer({})} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition duration-300">
                    <i data-feather="plus" className="w-5 h-5 mr-2"></i> Add Customer
                </button>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <input
                    type="text"
                    placeholder="Search customers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg mb-4"
                />
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3">Name</th>
                                <th className="p-3">Contact</th>
                                <th className="p-3">GST No.</th>
                                <th className="p-3">Address</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCustomers.map(customer => (
                                <tr key={customer.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">{customer.name}</td>
                                    <td className="p-3">{customer.phone}<br/>{customer.email}</td>
                                    <td className="p-3">{customer.gst_no}</td>
                                    <td className="p-3">{customer.address}</td>
                                    <td className="p-3">
                                        <button onClick={() => setEditingCustomer(customer)} className="text-blue-500 hover:text-blue-700 mr-4"><i data-feather="edit-2" className="w-5 h-5"></i></button>
                                        <button onClick={() => handleDelete(customer.id)} className="text-red-500 hover:text-red-700"><i data-feather="trash-2" className="w-5 h-5"></i></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <CustomerModal customer={editingCustomer} onClose={() => setEditingCustomer(null)} onSave={handleSave} />
        </div>
    );
};

export default Customers;
