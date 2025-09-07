
import { User, Customer, Product, Invoice, InvoiceItem } from '../types';

// Mock Data
let users: User[] = [
    { id: 1, name: 'Admin User', email: 'admin@almubeen.com', phone: '1234567890', role: 'Admin' },
    { id: 2, name: 'Manager User', email: 'manager@almubeen.com', phone: '0987654321', role: 'Manager' },
];

let customers: Customer[] = [
    { id: 1, name: 'Priya Constructions', phone: '9876543210', email: 'priya@construct.com', gst_no: '34ABCDE1234F1Z5', address: '123 Main St, Puducherry', created_at: '2023-10-01' },
    { id: 2, name: 'Kumar Electricals', phone: '8765432109', email: 'kumar@elec.com', gst_no: '34FGHIJ5678K1Z9', address: '456 Market Rd, Villianur', created_at: '2023-10-05' },
];

let products: Product[] = [
    { id: 1, name: 'LED Bulb 9W', description: 'Philips 9W B22 LED Bulb', price: 120, stock: 150, low_stock_alert: 20 },
    { id: 2, name: 'Ceiling Fan', description: 'Crompton High-Speed Fan', price: 2500, stock: 30, low_stock_alert: 5 },
    { id: 3, name: '1.5mm Wire Coil', description: 'Finolex 90m Wire Coil', price: 1800, stock: 15, low_stock_alert: 5 },
];

let invoices: Invoice[] = [
    { id: 1, customer_id: 1, invoice_no: 'INV-001', date: '2023-10-26', status: 'Paid', subtotal: 5100, tax: 918, total: 6018, notes: 'Full payment received.', created_at: '2023-10-26', 
        items: [
            { id: 1, product_id: 1, qty: 10, price: 120, total: 1200 },
            { id: 2, product_id: 3, qty: 2, price: 1800, total: 3600 },
        ] 
    },
    { id: 2, customer_id: 2, invoice_no: 'INV-002', date: new Date().toISOString().split('T')[0], status: 'Pending', subtotal: 2500, tax: 450, total: 2950, notes: '', created_at: new Date().toISOString(), 
        items: [
            { id: 3, product_id: 2, qty: 1, price: 2500, total: 2500 }
        ]
    },
];

const simulateDelay = <T,>(data: T): Promise<T> => new Promise(resolve => setTimeout(() => resolve(data), 300));

// Users API
export const getUsers = () => simulateDelay([...users]);
export const addUser = async (user: Omit<User, 'id'>) => {
    const newUser = { ...user, id: Date.now() };
    users.push(newUser);
    return simulateDelay(newUser);
};
export const updateUser = async (user: User) => {
    users = users.map(u => u.id === user.id ? user : u);
    return simulateDelay(user);
};
export const deleteUser = async (id: number) => {
    users = users.filter(u => u.id !== id);
    return simulateDelay({ success: true });
};

// Customers API
export const getCustomers = () => simulateDelay([...customers]);
export const addCustomer = async (customer: Omit<Customer, 'id' | 'created_at'>) => {
    const newCustomer = { ...customer, id: Date.now(), created_at: new Date().toISOString() };
    customers.push(newCustomer);
    return simulateDelay(newCustomer);
};
export const updateCustomer = async (customer: Customer) => {
    customers = customers.map(c => c.id === customer.id ? customer : c);
    return simulateDelay(customer);
};
export const deleteCustomer = async (id: number) => {
    customers = customers.filter(c => c.id !== id);
    return simulateDelay({ success: true });
};

// Products API
export const getProducts = () => simulateDelay([...products]);
export const addProduct = async (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: Date.now() };
    products.push(newProduct);
    return simulateDelay(newProduct);
};
export const updateProduct = async (product: Product) => {
    products = products.map(p => p.id === product.id ? product : p);
    return simulateDelay(product);
};
export const deleteProduct = async (id: number) => {
    products = products.filter(p => p.id !== id);
    return simulateDelay({ success: true });
};

// Invoices API
export const getInvoices = async (): Promise<Invoice[]> => {
    const detailedInvoices = invoices.map(inv => ({
        ...inv,
        customer: customers.find(c => c.id === inv.customer_id),
        items: inv.items.map(item => ({
            ...item,
            product_name: products.find(p => p.id === item.product_id)?.name || 'Unknown Product'
        }))
    }));
    return simulateDelay(detailedInvoices);
};

export const getInvoice = async (id: number): Promise<Invoice | null> => {
    const invoice = invoices.find(inv => inv.id === id);
    if (!invoice) return simulateDelay(null);

    const detailedInvoice = {
        ...invoice,
        customer: customers.find(c => c.id === invoice.customer_id),
        items: invoice.items.map(item => ({
            ...item,
            product_name: products.find(p => p.id === item.product_id)?.name || 'Unknown Product'
        }))
    };
    return simulateDelay(detailedInvoice);
};


export const addInvoice = async (invoice: Omit<Invoice, 'id' | 'created_at' | 'invoice_no'>) => {
    const newInvoiceNo = `INV-${String(invoices.length + 1).padStart(3, '0')}`;
    const newInvoice = { ...invoice, id: Date.now(), invoice_no: newInvoiceNo, created_at: new Date().toISOString() };
    invoices.push(newInvoice);
    // update stock
    newInvoice.items.forEach(item => {
        const product = products.find(p => p.id === item.product_id);
        if (product) {
            product.stock -= item.qty;
        }
    });
    return simulateDelay(newInvoice);
};
export const updateInvoice = async (invoice: Invoice) => {
    invoices = invoices.map(i => i.id === invoice.id ? invoice : i);
    return simulateDelay(invoice);
};
export const deleteInvoice = async (id: number) => {
    invoices = invoices.filter(i => i.id !== id);
    return simulateDelay({ success: true });
};
