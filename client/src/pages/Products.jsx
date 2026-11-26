import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

// Displays product inventory table with search, category filtering, and pagination
// Admins can create, edit, and delete products; low-stock rows are highlighted in red
const Products = () => {
  const { isAdmin } = useAuth();

  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [availableCategories, setAvailableCategories] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Modal form state for adding/editing a product
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    lowStockLimit: '5'
  });
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  // Fetches products list with active query parameters (search, category, page)
  const fetchProducts = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        page,
        limit: 8
      };
      if (search.trim()) params.search = search.trim();
      if (category.trim()) params.category = category.trim();

      const response = await api.get('/products', { params });
      setProducts(response.data.products);
      setPage(response.data.page);
      setTotalPages(response.data.totalPages);
      setTotalProducts(response.data.totalProducts);

      // Collect unique categories for the filter dropdown
      const cats = Array.from(
        new Set(response.data.products.map((p) => p.category).filter(Boolean))
      );
      setAvailableCategories((prev) => Array.from(new Set([...prev, ...cats])));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, category]);

  // Handles submitting search filter with reset to page 1
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  // Opens modal for creating a new product
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category: '',
      price: '',
      stock: '0',
      lowStockLimit: '5'
    });
    setModalError('');
    setIsModalOpen(true);
  };

  // Opens modal pre-populated with data to edit an existing product
  const handleOpenEditModal = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      category: prod.category,
      price: prod.price.toString(),
      stock: prod.stock.toString(),
      lowStockLimit: prod.lowStockLimit.toString()
    });
    setModalError('');
    setIsModalOpen(true);
  };

  // Handles saving product (POST for new, PUT for edit)
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);

    const payload = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock, 10),
      lowStockLimit: parseInt(formData.lowStockLimit, 10)
    };

    if (isNaN(payload.price) || payload.price < 0) {
      setModalError('Price must be a valid number >= 0');
      setModalLoading(false);
      return;
    }
    if (isNaN(payload.stock) || payload.stock < 0) {
      setModalError('Stock must be a valid integer >= 0');
      setModalLoading(false);
      return;
    }

    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to save product');
    } finally {
      setModalLoading(false);
    }
  };

  // Deletes a product after confirmation from the admin
  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(`Are you sure you want to delete product "${name}"?`);
    if (!confirmed) return;

    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2>Products Management</h2>
          <p className="page-subtitle">Total products: {totalProducts}</p>
        </div>
        {isAdmin && (
          <button onClick={handleOpenAddModal} className="btn-primary">
            + Add Product
          </button>
        )}
      </div>

      {/* Search and Category Filter Toolbar */}
      <div className="filter-toolbar">
        <form onSubmit={handleSearchSubmit} className="search-form">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name..."
            className="input-search"
          />
          <button type="submit" className="btn-secondary">
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setPage(1);
              }}
              className="btn-outline"
            >
              Clear
            </button>
          )}
        </form>

        <div className="category-filter">
          <label htmlFor="cat-select">Category:</label>
          <select
            id="cat-select"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="select-category"
          >
            <option value="">All Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Products Table */}
      {loading ? (
        <div className="loading-container">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="empty-container">No products found.</div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price ($)</th>
                <th>Stock</th>
                <th>Low Limit</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => {
                const isLowStock = prod.stock <= prod.lowStockLimit;
                return (
                  <tr
                    key={prod._id}
                    className={isLowStock ? 'row-low-stock' : ''}
                  >
                    <td>
                      <strong>{prod.name}</strong>
                      {isLowStock && (
                        <span className="badge-warning">Low Stock</span>
                      )}
                    </td>
                    <td>{prod.category}</td>
                    <td>${prod.price.toFixed(2)}</td>
                    <td>
                      <span className={isLowStock ? 'text-danger fw-bold' : ''}>
                        {prod.stock}
                      </span>
                    </td>
                    <td>{prod.lowStockLimit}</td>
                    {isAdmin && (
                      <td className="table-actions">
                        <button
                          onClick={() => handleOpenEditModal(prod)}
                          className="btn-sm btn-outline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(prod._id, prod.name)}
                          className="btn-sm btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-outline btn-sm"
          >
            &laquo; Previous
          </button>
          <span className="pagination-info">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="btn-outline btn-sm"
          >
            Next &raquo;
          </button>
        </div>
      )}

      {/* Modal for Add / Edit Product */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>

            {modalError && <div className="error-banner">{modalError}</div>}

            <form onSubmit={handleModalSubmit} className="modal-form">
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="e.g. Stationery, Electronics"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Initial Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Low Stock Limit</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.lowStockLimit}
                    onChange={(e) =>
                      setFormData({ ...formData, lowStockLimit: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={modalLoading}
                >
                  {modalLoading
                    ? 'Saving...'
                    : editingProduct
                    ? 'Update Product'
                    : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
