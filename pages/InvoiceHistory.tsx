
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getInvoices, deleteInvoice, updateInvoice } from '../services/api';
import { Invoice } from '../types';

const InvoiceHistory: React.FC = () => {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const navigate = useNavigate();

    useEffect(() => {
        fetchInvoices();
    }, []);
    
    useEffect(() => {
        if(window.feather) window.feather.replace();
    }, [filteredInvoices]);

    useEffect(() => {
        let result = invoices;
        if (statusFilter !== 'All') {
            result = result.filter(inv => inv.status === statusFilter);
        }
        if (searchTerm) {
            result = result.filter(inv =>
                inv.invoice_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
                inv.customer?.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        setFilteredInvoices(result);
    }, [searchTerm, statusFilter, invoices]);

    const fetchInvoices = async () => {
        const data = await getInvoices();
        setInvoices(data);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this invoice?')) {
            await deleteInvoice(id);
            fetchInvoices();
        }
    };

    const handleStatusChange = async (invoice: Invoice, newStatus: 'Paid' | 'Pending') => {
        const updatedInvoice = { ...invoice, status: newStatus };
        await updateInvoice(updatedInvoice);
        fetchInvoices();
    };

    const totalAmount = filteredInvoices.reduce((sum, inv) => sum + inv.total, 0);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Invoice History</h1>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input
                        type="text"
                        placeholder="Search by Invoice No or Customer Name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg"
                    >
                        <option value="All">All Statuses</option>
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                    </select>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3">Invoice No</th>
                                <th className="p-3">Customer</th>
                                <th className="p-3">Date</th>
                                <th className="p-3">Total</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInvoices.map(invoice => (
                                <tr key={invoice.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">{invoice.invoice_no}</td>
                                    <td className="p-3">{invoice.customer?.name}</td>
                                    <td className="p-3">{new Date(invoice.date).toLocaleDateString()}</td>
                                    <td className="p-3">₹{invoice.total.toFixed(2)}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            invoice.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {invoice.status}
                                        </span>
                                    </td>
                                    <td className="p-3 flex items-center gap-2">
                                        <button onClick={() => navigate(`/invoices/view/${invoice.id}`)} className="text-gray-500 hover:text-gray-700"><i data-feather="eye" className="w-5 h-5"></i></button>
                                        {invoice.status === 'Pending' && <button onClick={() => handleStatusChange(invoice, 'Paid')} title="Mark as Paid" className="text-green-500 hover:text-green-700"><i data-feather="check-circle" className="w-5 h-5"></i></button>}
                                        <button onClick={() => handleDelete(invoice.id)} className="text-red-500 hover:text-red-700"><i data-feather="trash-2" className="w-5 h-5"></i></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="mt-4 text-right font-bold text-lg">
                    Total: ₹{totalAmount.toFixed(2)}
                </div>
            </div>
        </div>
    );
};

export default InvoiceHistory;
