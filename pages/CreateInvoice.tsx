
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCustomers, getProducts, addInvoice } from '../services/api';
import { Customer, Product, InvoiceItem, Invoice } from '../types';

const CreateInvoice: React.FC = () => {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
    const [notes, setNotes] = useState('');

    useEffect(() => {
        const loadData = async () => {
            setCustomers(await getCustomers());
            setProducts(await getProducts());
        };
        loadData();
    }, []);

    const handleAddItem = () => {
        const newItem: InvoiceItem = {
            id: Date.now(),
            product_id: 0,
            qty: 1,
            price: 0,
            total: 0,
        };
        setInvoiceItems([...invoiceItems, newItem]);
    };
    
    const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
        const updatedItems = [...invoiceItems];
        const item = updatedItems[index];
        (item[field] as any) = value;

        if (field === 'product_id') {
            const product = products.find(p => p.id === parseInt(value));
            if (product) {
                item.price = product.price;
            }
        }
        
        item.total = item.qty * item.price;
        updatedItems[index] = item;
        setInvoiceItems(updatedItems);
    };

    const handleRemoveItem = (index: number) => {
        setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
    };

    const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.18; // Example 18% tax
    const total = subtotal + tax;

    const handleSaveInvoice = async () => {
        if (!selectedCustomer) {
            alert('Please select a customer.');
            return;
        }
        if (invoiceItems.length === 0) {
            alert('Please add at least one item to the invoice.');
            return;
        }

        const newInvoice: Omit<Invoice, 'id' | 'created_at' | 'invoice_no'> = {
            customer_id: selectedCustomer.id,
            date: invoiceDate,
            status: 'Pending',
            subtotal,
            tax,
            total,
            notes,
            items: invoiceItems.map(({product_id, qty, price, total}) => ({id: 0, product_id, qty, price, total})),
        };

        const savedInvoice = await addInvoice(newInvoice);
        alert('Invoice created successfully!');
        navigate(`/invoices/view/${savedInvoice.id}`);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Create New Invoice</h1>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-gray-700 font-bold mb-2">Customer</label>
                        <select
                            onChange={(e) => setSelectedCustomer(customers.find(c => c.id === parseInt(e.target.value)) || null)}
                            className="w-full p-2 border rounded"
                        >
                            <option>Select a customer</option>
                            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-700 font-bold mb-2">Invoice Date</label>
                        <input
                            type="date"
                            value={invoiceDate}
                            onChange={(e) => setInvoiceDate(e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                    </div>
                </div>
                 {selectedCustomer && (
                    <div className="mt-4 p-4 bg-gray-50 rounded border">
                        <h3 className="font-bold">{selectedCustomer.name}</h3>
                        <p>{selectedCustomer.address}</p>
                        <p>{selectedCustomer.phone}</p>
                        <p>GST: {selectedCustomer.gst_no}</p>
                    </div>
                )}
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-gray-700 mb-4">Invoice Items</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-2 text-left">Product/Service</th>
                                <th className="p-2 text-left w-24">Qty</th>
                                <th className="p-2 text-left w-32">Price</th>
                                <th className="p-2 text-left w-32">Total</th>
                                <th className="p-2 w-12"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoiceItems.map((item, index) => (
                                <tr key={item.id} className="border-b">
                                    <td className="p-2">
                                        <select
                                            value={item.product_id}
                                            onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                                            className="w-full p-2 border rounded"
                                        >
                                            <option>Select a product</option>
                                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    </td>
                                    <td className="p-2"><input type="number" value={item.qty} onChange={(e) => handleItemChange(index, 'qty', parseInt(e.target.value))} className="w-full p-2 border rounded" /></td>
                                    <td className="p-2"><input type="number" value={item.price} onChange={(e) => handleItemChange(index, 'price', parseFloat(e.target.value))} className="w-full p-2 border rounded" /></td>
                                    <td className="p-2 font-semibold">₹{item.total.toFixed(2)}</td>
                                    <td className="p-2"><button onClick={() => handleRemoveItem(index)} className="text-red-500 hover:text-red-700">&times;</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <button onClick={handleAddItem} className="mt-4 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded">Add Item</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="bg-white p-6 rounded-lg shadow-md">
                    <label className="block text-gray-700 font-bold mb-2">Notes</label>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full p-2 border rounded" rows={4}></textarea>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md flex flex-col justify-between">
                    <div className="space-y-2">
                        <div className="flex justify-between"><span>Subtotal:</span> <span>₹{subtotal.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span>Tax (18%):</span> <span>₹{tax.toFixed(2)}</span></div>
                        <div className="flex justify-between text-2xl font-bold"><span>Total:</span> <span>₹{total.toFixed(2)}</span></div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button onClick={handleSaveInvoice} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg text-lg">Save Invoice</button>
            </div>
        </div>
    );
};

export default CreateInvoice;
