
import React, { useState, useEffect } from 'react';
import { getProducts, addProduct, updateProduct, deleteProduct } from '../services/api';
import { Product } from '../types';

const ProductModal: React.FC<{ product: Partial<Product> | null, onClose: () => void, onSave: (product: Product) => void }> = ({ product, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<Product>>({ name: '', description: '', price: 0, stock: 0, low_stock_alert: 0 });

    useEffect(() => {
        if (product) {
            setFormData(product);
        } else {
            setFormData({ name: '', description: '', price: 0, stock: 0, low_stock_alert: 0 });
        }
    }, [product]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: name === 'price' || name === 'stock' || name === 'low_stock_alert' ? parseFloat(value) : value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as Product);
    };

    if (!product) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6">{formData.id ? 'Edit Product' : 'Add New Product'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="name" value={formData.name} onChange={handleChange} placeholder="Product Name" className="p-2 border rounded w-full" required />
                    <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" className="p-2 border rounded w-full" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input name="price" type="number" value={formData.price} onChange={handleChange} placeholder="Price" className="p-2 border rounded w-full" required />
                        <input name="stock" type="number" value={formData.stock} onChange={handleChange} placeholder="Stock" className="p-2 border rounded w-full" required />
                        <input name="low_stock_alert" type="number" value={formData.low_stock_alert} onChange={handleChange} placeholder="Low Stock Alert" className="p-2 border rounded w-full" />
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded">Cancel</button>
                        <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">{formData.id ? 'Update' : 'Save'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Products: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

    useEffect(() => {
        fetchProducts();
    }, []);
    
    useEffect(() => {
        if(window.feather) window.feather.replace();
    }, [products]);

    const fetchProducts = async () => {
        const data = await getProducts();
        setProducts(data);
    };

    const handleSave = async (product: Product) => {
        if (product.id) {
            await updateProduct(product);
        } else {
            await addProduct(product);
        }
        fetchProducts();
        setEditingProduct(null);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            await deleteProduct(id);
            fetchProducts();
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Products & Services</h1>
                <button onClick={() => setEditingProduct({})} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition duration-300">
                    <i data-feather="plus" className="w-5 h-5 mr-2"></i> Add Product
                </button>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg mb-4"
                />
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3">Name</th>
                                <th className="p-3">Description</th>
                                <th className="p-3">Price</th>
                                <th className="p-3">Stock</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map(product => (
                                <tr key={product.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">{product.name}</td>
                                    <td className="p-3 text-sm text-gray-600">{product.description}</td>
                                    <td className="p-3">₹{product.price.toFixed(2)}</td>
                                    <td className="p-3">{product.stock <= product.low_stock_alert ? <span className="text-red-500 font-bold">{product.stock}</span> : product.stock}</td>
                                    <td className="p-3">
                                        <button onClick={() => setEditingProduct(product)} className="text-blue-500 hover:text-blue-700 mr-4"><i data-feather="edit-2" className="w-5 h-5"></i></button>
                                        <button onClick={() => handleDelete(product.id)} className="text-red-500 hover:text-red-700"><i data-feather="trash-2" className="w-5 h-5"></i></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <ProductModal product={editingProduct} onClose={() => setEditingProduct(null)} onSave={handleSave} />
        </div>
    );
};

export default Products;
