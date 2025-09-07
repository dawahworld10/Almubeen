
import React, { useState } from 'react';
import { COMPANY_INFO } from '../constants';

const Settings: React.FC = () => {
    const [companyInfo, setCompanyInfo] = useState(COMPANY_INFO);
    const [invoicePrefix, setInvoicePrefix] = useState('INV-');
    const [currency, setCurrency] = useState('INR');
    const [toast, setToast] = useState('');

    const handleSave = () => {
        // In a real app, this would save to a database.
        console.log('Saving settings:', { companyInfo, invoicePrefix, currency });
        setToast('Settings saved successfully!');
        setTimeout(() => setToast(''), 3000);
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
            
            {toast && <div className="bg-green-100 text-green-700 p-3 rounded">{toast}</div>}

            <div className="bg-white p-8 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold mb-6 text-gray-700 border-b pb-4">Company Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Company Name</label>
                        <input
                            type="text"
                            value={companyInfo.name}
                            onChange={(e) => setCompanyInfo({...companyInfo, name: e.target.value})}
                            className="w-full p-2 border rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Phone Numbers</label>
                        <input
                            type="text"
                            value={companyInfo.phone}
                            onChange={(e) => setCompanyInfo({...companyInfo, phone: e.target.value})}
                            className="w-full p-2 border rounded"
                        />
                    </div>
                     <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-600 mb-1">Address</label>
                        <input
                            type="text"
                            value={companyInfo.address}
                            onChange={(e) => setCompanyInfo({...companyInfo, address: e.target.value})}
                            className="w-full p-2 border rounded"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold mb-6 text-gray-700 border-b pb-4">Invoice Settings</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Invoice Prefix</label>
                        <input
                            type="text"
                            value={invoicePrefix}
                            onChange={(e) => setInvoicePrefix(e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Currency Symbol</label>
                        <input
                            type="text"
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition duration-300">
                    Save Settings
                </button>
            </div>
        </div>
    );
};

export default Settings;
