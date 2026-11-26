import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

// Displays complete receipt/invoice details for a specific bill
// Includes print layout and window.print() trigger with navigation hidden during print
const BillDetails = () => {
  const { id } = useParams();

  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetches bill details by ID from the backend
  useEffect(() => {
    const fetchBillDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await api.get(`/bills/${id}`);
        setBill(response.data.bill);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load bill details');
      } finally {
        setLoading(false);
      }
    };

    fetchBillDetails();
  }, [id]);

  // Launches native browser print dialog for printing invoice
  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="loading-container">Loading invoice details...</div>;
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-banner">{error}</div>
        <Link to="/bills" className="btn-secondary">
          &larr; Back to Bills
        </Link>
      </div>
    );
  }

  if (!bill) {
    return (
      <div className="page-container">
        <div className="empty-container">Bill not found.</div>
        <Link to="/bills" className="btn-secondary">
          &larr; Back to Bills
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Action Header (Hidden during Print) */}
      <div className="page-header no-print">
        <Link to="/bills" className="btn-outline btn-sm">
          &larr; Back to Bills List
        </Link>
        <button onClick={handlePrint} className="btn-primary">
          Print Invoice
        </button>
      </div>

      {/* Printable Invoice Card */}
      <div className="invoice-card">
        <div className="invoice-header">
          <div>
            <h1 className="invoice-title">INVOICE / BILL</h1>
            <p className="invoice-number">
              Bill Number: <strong>{bill.billNumber}</strong>
            </p>
          </div>
          <div className="invoice-meta">
            <p>
              Date: <strong>{new Date(bill.createdAt).toLocaleDateString()}</strong>
            </p>
            <p>
              Time: <strong>{new Date(bill.createdAt).toLocaleTimeString()}</strong>
            </p>
            <p>
              Cashier:{' '}
              <strong>
                {bill.createdBy ? bill.createdBy.name : 'Shop Staff'}
              </strong>
            </p>
          </div>
        </div>

        <hr className="divider" />

        {/* Billed Items Table */}
        <table className="invoice-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Item Description</th>
              <th className="text-right">Price</th>
              <th className="text-center">Quantity</th>
              <th className="text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map((item, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>
                  <strong>{item.name}</strong>
                </td>
                <td className="text-right">${item.price.toFixed(2)}</td>
                <td className="text-center">{item.quantity}</td>
                <td className="text-right">${item.subtotal.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Invoice Total */}
        <div className="invoice-total-section">
          <div className="total-box">
            <span className="total-label">Grand Total:</span>
            <span className="total-value">${bill.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <div className="invoice-footer">
          <p>Thank you for shopping with us!</p>
        </div>
      </div>
    </div>
  );
};

export default BillDetails;
