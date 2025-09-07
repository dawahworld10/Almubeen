
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getInvoices, getProducts, getCustomers } from '../services/api';
import { Invoice, Product, Customer } from '../types';

const Dashboard: React.FC = () => {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            setInvoices(await getInvoices());
            setProducts(await getProducts());
            setCustomers(await getCustomers());
        };
        fetchData();
    }, []);
    
    useEffect(() => {
        if(window.feather) window.feather.replace();
    }, []);

    const totalSales = invoices.reduce((sum, inv) => sum + inv.total, 0);
    const paidBills = invoices.filter(inv => inv.status === 'Paid');
    const totalPaid = paidBills.reduce((sum, inv) => sum + inv.total, 0);
    const pendingBills = invoices.filter(inv => inv.status === 'Pending');
    const totalPending = pendingBills.reduce((sum, inv) => sum + inv.total, 0);
    
    const today = new Date().toISOString().split('T')[0];
    const todaysRevenue = invoices
        .filter(inv => inv.date === today && inv.status === 'Paid')
        .reduce((sum, inv) => sum + inv.total, 0);
        
    const lowStockProducts = products.filter(p => p.stock <= p.low_stock_alert);

    // Monthly Sales Data
    const monthlySalesData = invoices.reduce((acc, invoice) => {
        const month = new Date(invoice.date).toLocaleString('default', { month: 'short' });
        acc[month] = (acc[month] || 0) + invoice.total;
        return acc;
    }, {} as {[key: string]: number});
    
    const chartData = Object.keys(monthlySalesData).map(month => ({ name: month, Sales: monthlySalesData[month] }));

    // Top Customers
    const customerSales = invoices.reduce((acc, inv) => {
        acc[inv.customer_id] = (acc[inv.customer_id] || 0) + inv.total;
        return acc;
    }, {} as {[key: number]: number});

    const topCustomers = Object.entries(customerSales)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([id, total]) => {
            const customer = customers.find(c => c.id === parseInt(id));
            return { name: customer?.name || 'Unknown', total };
        });

    // Top Products
    const productSales = invoices.flatMap(inv => inv.items).reduce((acc, item) => {
        acc[item.product_id] = (acc[item.product_id] || 0) + item.qty;
        return acc;
    }, {} as {[key: number]: number});

    const topProducts = Object.entries(productSales)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([id, qty]) => {
            const product = products.find(p => p.id === parseInt(id));
            return { name: product?.name || 'Unknown', qty };
        });

    const StatsCard = ({ title, value, icon, color }: { title: string, value: string | number, icon: string, color: string }) => (
        <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
            <div className={`p-3 rounded-full mr-4 ${color}`}>
                <i data-feather={icon} className="text-white w-6 h-6"></i>
            </div>
            <div>
                <p className="text-sm text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard title="Total Sales" value={`₹${totalSales.toFixed(2)}`} icon="trending-up" color="bg-blue-500" />
                <StatsCard title="Total Paid Bills" value={`₹${totalPaid.toFixed(2)}`} icon="check-circle" color="bg-green-500" />
                <StatsCard title="Total Pending Bills" value={`₹${totalPending.toFixed(2)}`} icon="alert-circle" color="bg-yellow-500" />
                <StatsCard title="Today's Revenue" value={`₹${todaysRevenue.toFixed(2)}`} icon="dollar-sign" color="bg-purple-500" />
            </div>

            {lowStockProducts.length > 0 && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md shadow-md" role="alert">
                    <p className="font-bold flex items-center"><i data-feather="alert-triangle" className="w-5 h-5 mr-2"></i>Low Stock Alert</p>
                    <p>
                        The following products are running low on stock: {lowStockProducts.map(p => `${p.name} (${p.stock})`).join(', ')}.
                    </p>
                </div>
            )}

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Monthly Sales Overview</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
                        <Legend />
                        <Bar dataKey="Sales" fill="#3B82F6" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Top 5 Customers</h2>
                     <ul className="space-y-3">
                        {topCustomers.map((c, i) => (
                            <li key={i} className="flex justify-between items-center text-gray-600">
                                <span>{c.name}</span>
                                <span className="font-semibold text-gray-800">₹{c.total.toFixed(2)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Top 5 Products</h2>
                    <ul className="space-y-3">
                        {topProducts.map((p, i) => (
                            <li key={i} className="flex justify-between items-center text-gray-600">
                                <span>{p.name}</span>
                                <span className="font-semibold text-gray-800">{p.qty} units</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
