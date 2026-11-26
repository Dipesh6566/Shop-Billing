import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// Billing workstation page with split view
// Left panel: Product catalog search and selection
// Right panel: Active cart with real-time subtotal calculation and checkout
const NewBill = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productError, setProductError] = useState('');

  // Cart state: array of { _id, name, price, stock, quantity, subtotal }
  const [cart, setCart] = useState([]);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Fetches products list matching optional search keyword
  const fetchProducts = async (keyword = '') => {
    setLoadingProducts(true);
    setProductError('');
    try {
      const params = { limit: 50 };
      if (keyword.trim()) params.search = keyword.trim();

      const response = await api.get('/products', { params });
      setProducts(response.data.products);
    } catch (err) {
      setProductError(err.response?.data?.message || 'Failed to fetch products');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Triggers catalog search on form submit
  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(search);
  };

  // Adds a product to the cart or increments its quantity if already present
  const addToCart = (product) => {
    setCheckoutError('');
    const existingIndex = cart.findIndex((item) => item._id === product._id);

    if (existingIndex > -1) {
      const currentItem = cart[existingIndex];
      if (currentItem.quantity >= product.stock) {
        setCheckoutError(
          `Cannot add more "${product.name}". Max available stock is ${product.stock}.`
        );
        return;
      }

      const updatedCart = [...cart];
      const newQty = currentItem.quantity + 1;
      updatedCart[existingIndex] = {
        ...currentItem,
        quantity: newQty,
        subtotal: Number((newQty * currentItem.price).toFixed(2))
      };
      setCart(updatedCart);
    } else {
      setCart([
        ...cart,
        {
          _id: product._id,
          name: product.name,
          price: product.price,
          stock: product.stock,
          quantity: 1,
          subtotal: Number(product.price.toFixed(2))
        }
      ]);
    }
  };

  // Updates the quantity of a specific item in the cart with bounds checking
  const handleQuantityChange = (productId, newQuantityStr) => {
    setCheckoutError('');
    const qty = parseInt(newQuantityStr, 10);

    const updatedCart = cart.map((item) => {
      if (item._id === productId) {
        if (isNaN(qty) || qty < 1) {
          return { ...item, quantity: 1, subtotal: item.price };
        }
        if (qty > item.stock) {
          setCheckoutError(
            `Quantity for "${item.name}" cannot exceed available stock (${item.stock}).`
          );
          return {
            ...item,
            quantity: item.stock,
            subtotal: Number((item.stock * item.price).toFixed(2))
          };
        }
        return {
          ...item,
          quantity: qty,
          subtotal: Number((qty * item.price).toFixed(2))
        };
      }
      return item;
    });

    setCart(updatedCart);
  };

  // Removes an item entirely from the cart
  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item._id !== productId));
  };

  // Calculates the grand total sum of all items in cart
  const grandTotal = Number(
    cart.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2)
  );

  // Submits the cart to POST /api/bills sending only productId and quantity
  const handleGenerateBill = async () => {
    if (cart.length === 0) {
      setCheckoutError('Cart is empty. Please add at least one product.');
      return;
    }

    setCheckoutError('');
    setCheckoutLoading(true);

    try {
      const payload = {
        items: cart.map((item) => ({
          productId: item._id,
          quantity: item.quantity
        }))
      };

      const response = await api.post('/bills', payload);
      // Navigate directly to the newly generated bill's details view
      navigate(`/bills/${response.data.bill._id}`);
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Failed to generate bill. Please try again.';
      setCheckoutError(msg);
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2>Create New Bill</h2>
          <p className="page-subtitle">
            Search items from catalog, add to cart, and generate billing invoice
          </p>
        </div>
      </div>

      <div className="billing-layout">
        {/* Left Side: Product Catalog Selection */}
        <div className="billing-catalog-panel">
          <h3>Product Catalog</h3>
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product name..."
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
                  fetchProducts('');
                }}
                className="btn-outline"
              >
                Reset
              </button>
            )}
          </form>

          {productError && <div className="error-banner">{productError}</div>}

          {loadingProducts ? (
            <div className="loading-container">Loading catalog...</div>
          ) : products.length === 0 ? (
            <div className="empty-container">No products found.</div>
          ) : (
            <div className="catalog-list">
              {products.map((prod) => {
                const outOfStock = prod.stock === 0;
                return (
                  <div
                    key={prod._id}
                    className={`catalog-item-card ${
                      outOfStock ? 'out-of-stock-card' : ''
                    }`}
                  >
                    <div className="catalog-item-info">
                      <h4>{prod.name}</h4>
                      <p className="catalog-item-meta">
                        Category: {prod.category} | Price: ${prod.price.toFixed(2)}
                      </p>
                      <p className="catalog-item-stock">
                        Available Stock:{' '}
                        <strong className={outOfStock ? 'text-danger' : ''}>
                          {prod.stock}
                        </strong>
                      </p>
                    </div>
                    <button
                      onClick={() => addToCart(prod)}
                      disabled={outOfStock}
                      className="btn-primary btn-sm"
                    >
                      {outOfStock ? 'Out of Stock' : '+ Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Active Cart & Bill Summary */}
        <div className="billing-cart-panel">
          <h3>Customer Bill Items ({cart.length})</h3>

          {checkoutError && <div className="error-banner">{checkoutError}</div>}

          {cart.length === 0 ? (
            <div className="empty-cart-container">
              <p>Your billing cart is empty.</p>
              <small>Click "+ Add" on any available product to start.</small>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="cart-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Qty</th>
                      <th>Subtotal</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <strong>{item.name}</strong>
                          <div className="text-muted small">Max: {item.stock}</div>
                        </td>
                        <td>${item.price.toFixed(2)}</td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            max={item.stock}
                            value={item.quantity}
                            onChange={(e) =>
                              handleQuantityChange(item._id, e.target.value)
                            }
                            className="input-qty"
                          />
                        </td>
                        <td>${item.subtotal.toFixed(2)}</td>
                        <td>
                          <button
                            onClick={() => removeFromCart(item._id)}
                            className="btn-icon-danger"
                            title="Remove item"
                          >
                            &times;
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="cart-summary">
                <div className="summary-row total-row">
                  <span>Grand Total:</span>
                  <span className="summary-amount">${grandTotal.toFixed(2)}</span>
                </div>

                <button
                  onClick={handleGenerateBill}
                  disabled={checkoutLoading}
                  className="btn-success btn-block"
                >
                  {checkoutLoading ? 'Processing Bill...' : 'Generate Bill'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewBill;
