
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { getInvoice } from '../services/api';
import { Invoice } from '../types';
import { COMPANY_INFO } from '../constants';
import { generateInvoicePDF } from '../services/pdfGenerator';

const ViewInvoice: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [invoice, setInvoice] = useState<Invoice | null>(null);
    const invoiceRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchInvoice = async () => {
            if (id) {
                const data = await getInvoice(parseInt(id));
                setInvoice(data);
            }
        };
        fetchInvoice();
    }, [id]);

    useEffect(() => {
        if (window.feather) window.feather.replace();
    }, [invoice]);

    if (!invoice) return <div className="text-center p-10">Loading invoice...</div>;

    const handlePrint = () => window.print();
    
    const handleDownloadPDF = () => {
        if (invoice) {
            generateInvoicePDF(invoice);
        }
    };

    const handleShare = (platform: 'whatsapp' | 'email') => {
        const message = `Here is your invoice ${invoice.invoice_no} from ${COMPANY_INFO.name} for a total of ₹${invoice.total.toFixed(2)}. Thank you for your business!`;
        if (platform === 'whatsapp') {
            window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
        } else {
             window.location.href = `mailto:?subject=Invoice from ${COMPANY_INFO.name}&body=${encodeURIComponent(message)}`;
        }
    };
    
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center print:hidden">
                <h1 className="text-3xl font-bold text-gray-800">Invoice Details</h1>
                <div className="flex gap-2">
                    <button onClick={handlePrint} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg flex items-center"><i data-feather="printer" className="w-4 h-4 mr-2"></i> Print</button>
                    <button onClick={handleDownloadPDF} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center"><i data-feather="download" className="w-4 h-4 mr-2"></i> Download PDF</button>
                    <button onClick={() => handleShare('whatsapp')} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg flex items-center"><i data-feather="message-circle" className="w-4 h-4 mr-2"></i> Share WhatsApp</button>
                    <button onClick={() => handleShare('email')} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg flex items-center"><i data-feather="mail" className="w-4 h-4 mr-2"></i> Share Email</button>
                </div>
            </div>

            <div ref={invoiceRef} className="bg-white p-8 rounded-lg shadow-lg" id="invoice-content">
                <header className="flex justify-between items-start pb-6 border-b">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">{COMPANY_INFO.name}</h1>
                        <p className="text-gray-600">{COMPANY_INFO.address}</p>
                        <p className="text-gray-600">Mobile: {COMPANY_INFO.phone}</p>
                    </div>
                    <img src={COMPANY_INFO.logoUrl} alt="Company Logo" className="w-24 h-24" />
                </header>
                
                <section className="grid grid-cols-2 gap-8 my-6">
                    <div>
                        <h2 className="text-gray-500 font-bold mb-2">BILL TO</h2>
                        <p className="font-bold text-lg">{invoice.customer?.name}</p>
                        <p>{invoice.customer?.address}</p>
                        <p>{invoice.customer?.phone}</p>
                        {invoice.customer?.gst_no && <p>GSTIN: {invoice.customer.gst_no}</p>}
                    </div>
                    <div className="text-right">
                        <h2 className="text-2xl font-bold">INVOICE</h2>
                        <p className="text-gray-600"><strong>Invoice #:</strong> {invoice.invoice_no}</p>
                        <p className="text-gray-600"><strong>Date:</strong> {new Date(invoice.date).toLocaleDateString()}</p>
                         <p className={`font-bold ${invoice.status === 'Paid' ? 'text-green-600' : 'text-red-600'}`}>
                            Status: {invoice.status}
                        </p>
                    </div>
                </section>

                <section>
                    <table className="w-full text-left">
                        <thead className="bg-gray-800 text-white">
                            <tr>
                                <th className="p-3 text-center">S.NO</th>
                                <th className="p-3">DESCRIPTION</th>
                                <th className="p-3 text-center">QTY</th>
                                <th className="p-3 text-right">RATE</th>
                                <th className="p-3 text-right">AMOUNT</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoice.items.map((item, index) => (
                                <tr key={item.id} className="border-b">
                                    <td className="p-3 text-center">{index + 1}</td>
                                    <td className="p-3">{item.product_name}</td>
                                    <td className="p-3 text-center">{item.qty}</td>
                                    <td className="p-3 text-right">₹{item.price.toFixed(2)}</td>
                                    <td className="p-3 text-right">₹{item.total.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                <section className="flex justify-end mt-6">
                    <div className="w-full max-w-xs space-y-2">
                        <div className="flex justify-between">
                            <span className="font-bold text-gray-600">Subtotal:</span>
                            <span>₹{invoice.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-bold text-gray-600">Tax (18%):</span>
                            <span>₹{invoice.tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold text-gray-800 border-t pt-2">
                            <span>TOTAL:</span>
                            <span>₹{invoice.total.toFixed(2)}</span>
                        </div>
                    </div>
                </section>
                
                {invoice.notes && (
                    <section className="mt-6">
                        <h3 className="font-bold text-gray-600 mb-1">Notes:</h3>
                        <p className="text-gray-500 text-sm">{invoice.notes}</p>
                    </section>
                )}

                <footer className="text-center pt-6 mt-6 border-t text-gray-500 text-sm">
                    <p>Thank you for your business!</p>
                    <p>Generated by AL MUBEEN ELECTRICAL Billing Software</p>
                </footer>
            </div>
        </div>
    );
};

export default ViewInvoice;
