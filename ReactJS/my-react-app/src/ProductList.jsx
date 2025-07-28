import React, { useState, useEffect } from 'react';
import axios from 'axios';

const token = "dd4547b88f082a2c391d91e050d909f55b81dd95";

function ProductForm() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    image: null,
  });

  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/products/', {
        headers: {
          Authorization: `Token ${token}`
        }
      });
      setProducts(res.data.results);
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    if (e.target.name === 'image') {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/api/products/${id}/`, {
        headers: {
          Authorization: `Token ${token}`
        }
      });
      setProducts(products.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append('name', formData.name);
    data.append('category', formData.category);
    data.append('price', formData.price);
    if (formData.image) {
      data.append('image', formData.image);
    }

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/products/', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Token ${token}`
        }
      });
      setProducts([...products, res.data]);
      setFormData({ name: '', category: '', price: '', image: null });
    } catch (err) {
      console.error('Submit error:', err.response?.data || err);
    }
  };

  return (
    <div style={{ display: 'flex', padding: '40px', gap: '40px', alignItems: 'flex-start' }}>
      <div className="addproduct">
        <div style={{ flex: 1, background: '#222', padding: '20px', borderRadius: '10px', color: '#fff' }}>
          <h2>🛒 Add New Product</h2>
          <form onSubmit={handleSubmit}>
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Product Name" required /><br /><br />
            <input name="category" value={formData.category} onChange={handleChange} placeholder="Category" required /><br /><br />
            <input name="price" value={formData.price} onChange={handleChange} placeholder="Price" type="number" required /><br /><br />
            <input name="image" onChange={handleChange} type="file" accept="image/*" /><br /><br />
            <button type="submit">Add Product</button>
          </form>
        </div>
      </div>

      <div style={{ flex: 2, background: '#111', padding: '20px', borderRadius: '10px', color: '#fff' }}>
        <h3>📋 Product List</h3>
        {products.length === 0 ? (
          <p>No products available yet.</p>
        ) : (
          <ul style={{ padding: 0 }}>
            {products.map((p) => (
              <li key={p.id} style={{ marginBottom: '20px', listStyle: 'none' }}>
                <strong>{p.name}</strong> – ₹{p.price} – {p.category} <br />
                {p.image && (
                  <img src={`http://127.0.0.1:8000/${p.image}`} alt={p.name} width="100" style={{ marginTop: '5px' }} />
                )}
                <br />
                <button onClick={() => handleDelete(p.id)} style={{ marginTop: '5px', background: 'red', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '5px' }}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ProductForm;
