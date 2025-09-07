
import React, { useState, useEffect } from 'react';
import { getInvoices, getCustomers } from '../services/api';
import { Invoice, Customer } from '../types';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const Reports: React.FC = () => {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
    
    const [filters, setFilters] = useState({
        customer: 'All',
        status: 'All',
        startDate: '',
        endDate: '',
    });

    useEffect(() => {
        const loadData = async () => {
            const invData = await getInvoices();
            const custData = await getCustomers();
            setInvoices(invData);
            setCustomers(custData);
            setFilteredInvoices(invData);
        };
        loadData();
    }, []);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    useEffect(() => {
        let result = invoices;
        if (filters.customer !== 'All') {
            result = result.filter(inv => inv.customer_id === parseInt(filters.customer));
        }
        if (filters.status !== 'All') {
            result = result.filter(inv => inv.status === filters.status);
        }
        if (filters.startDate) {
            result = result.filter(inv => new Date(inv.date) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            result = result.filter(inv => new Date(inv.date) <= new Date(filters.endDate));
        }
        setFilteredInvoices(result);
    }, [filters, invoices]);

    const totalEarnings = filteredInvoices.filter(i => i.status === 'Paid').reduce((sum, inv) => sum + inv.total, 0);
    const pendingAmount = filteredInvoices.filter(i => i.status === 'Pending').reduce((sum, inv) => sum + inv.total, 0);

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Sales Report", 14, 16);
        (doc as any).autoTable({
            startY: 22,
            head: [['Invoice No', 'Customer', 'Date', 'Status', 'Total']],
            body: filteredInvoices.map(inv => [
                inv.invoice_no,
                inv.customer?.name,
                new Date(inv.date).toLocaleDateString(),
                inv.status,
                `Rs.${inv.total.toFixed(2)}`
            ]),
        });
        doc.save('sales_report.pdf');
    };

    const exportToCSV = () => {
        const headers = ['Invoice No', 'Customer', 'Date', 'Status', 'Total'];
        const rows = filteredInvoices.map(inv => [
            inv.invoice_no,
            inv.customer?.name,
            new Date(inv.date).toLocaleDateString(),
            inv.status,
            inv.total.toFixed(2)
        ].join(','));
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "sales_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Sales Reports</h1>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <select name="customer" value={filters.customer} onChange={handleFilterChange} className="p-2 border rounded">
                        <option value="All">All Customers</option>
                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select name="status" value={filters.status} onChange={handleFilterChange} className="p-2 border rounded">
                        <option value="All">All Statuses</option>
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                    </select>
                    <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="p-2 border rounded" />
                    <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="p-2 border rounded" />
                </div>
                <div className="flex gap-2">
                    <button onClick={exportToPDF} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded">Export PDF</button>
                    <button onClick={exportToCSV} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded">Export CSV</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="bg-green-100 p-6 rounded-lg text-green-800">
                    <h3 className="font-bold text-lg">Total Earnings</h3>
                    <p className="text-3xl font-bold">₹{totalEarnings.toFixed(2)}</p>
                 </div>
                 <div className="bg-yellow-100 p-6 rounded-lg text-yellow-800">
                    <h3 className="font-bold text-lg">Pending Amount</h3>
                    <p className="text-3xl font-bold">₹{pendingAmount.toFixed(2)}</p>
                 </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3">Invoice No</th>
                                <th className="p-3">Customer</th>
                                <th className="p-3">Date</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInvoices.map(invoice => (
                                <tr key={invoice.id} className="border-b">
                                    <td className="p-3">{invoice.invoice_no}</td>
                                    <td className="p-3">{invoice.customer?.name}</td>
                                    <td className="p-3">{new Date(invoice.date).toLocaleDateString()}</td>
                                    <td className="p-3">{invoice.status}</td>
                                    <td className="p-3 text-right">₹{invoice.total.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;
