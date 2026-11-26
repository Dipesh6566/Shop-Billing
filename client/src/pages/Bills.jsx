import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

// Displays chronological table of generated customer bills with pagination
// Staff sees their created bills; Admins view all system-wide transactions
const Bills = () => {
  const [bills, setBills] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBills, setTotalBills] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetches paginated bills list from backend
  const fetchBills = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/bills', {
        params: { page, limit: 10 }
      });
      setBills(response.data.bills);
      setPage(response.data.page);
      setTotalPages(response.data.totalPages);
      setTotalBills(response.data.totalBills);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [page]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2>Billing History</h2>
          <p className="page-subtitle">Total records: {totalBills}</p>
        </div>
        <Link to="/new-bill" className="btn-primary">
          + New Bill
        </Link>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="loading-container">Loading bills...</div>
      ) : bills.length === 0 ? (
        <div className="empty-container">No bills yet.</div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Date & Time</th>
                <th>Items Count</th>
                <th>Total Amount ($)</th>
                <th>Created By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill._id}>
                  <td>
                    <Link to={`/bills/${bill._id}`} className="link-bold">
                      {bill.billNumber}
                    </Link>
                  </td>
                  <td>{new Date(bill.createdAt).toLocaleString()}</td>
                  <td>{bill.items?.length || 0} items</td>
                  <td>
                    <strong>${bill.totalAmount.toFixed(2)}</strong>
                  </td>
                  <td>
                    {bill.createdBy ? (
                      <span>
                        {bill.createdBy.name}{' '}
                        <small className="text-muted">
                          ({bill.createdBy.role})
                        </small>
                      </span>
                    ) : (
                      'Unknown'
                    )}
                  </td>
                  <td>
                    <Link to={`/bills/${bill._id}`} className="btn-sm btn-outline">
                      View Invoice
                    </Link>
                  </td>
                </tr>
              ))}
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
    </div>
  );
};

export default Bills;
