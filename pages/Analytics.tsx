
import React, { useState, useEffect } from 'react';
import { getInvoices, getProducts } from '../services/api';
import { Invoice, Product } from '../types';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Analytics: React.FC = () => {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            setInvoices(await getInvoices());
            setProducts(await getProducts());
        };
        fetchData();
    }, []);

    // Sales by Month
    const salesByMonth = invoices.reduce((acc, inv) => {
        const month = new Date(inv.date).toLocaleString('default', { month: 'short', year: 'numeric' });
        acc[month] = (acc[month] || 0) + inv.total;
        return acc;
    }, {} as { [key: string]: number });
    const salesByMonthData = Object.keys(salesByMonth).map(key => ({ name: key, sales: salesByMonth[key] }));

    // Payment Status
    const paidCount = invoices.filter(i => i.status === 'Paid').length;
    const pendingCount = invoices.filter(i => i.status === 'Pending').length;
    const paymentStatusData = [
        { name: 'Paid', value: paidCount },
        { name: 'Pending', value: pendingCount },
    ];
    const COLORS = ['#10B981', '#F59E0B'];

    // Revenue Trend
    const revenueTrend = invoices
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map(inv => ({ date: inv.date, revenue: inv.total }));

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Analytics</h1>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Monthly Sales Performance</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={salesByMonthData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
                        <Legend />
                        <Bar dataKey="sales" fill="#3b82f6" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Invoice Status</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={paymentStatusData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                {paymentStatusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                     <h2 className="text-xl font-semibold text-gray-700 mb-4">Revenue Trend</h2>
                     <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={revenueTrend}>
                           <CartesianGrid strokeDasharray="3 3" />
                           <XAxis dataKey="date" tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric'})} />
                           <YAxis />
                           <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
                           <Legend />
                           <Line type="monotone" dataKey="revenue" stroke="#8884d8" activeDot={{ r: 8 }} />
                        </LineChart>
                     </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
