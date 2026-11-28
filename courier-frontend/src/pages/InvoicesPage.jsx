import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/features.css';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        'http://localhost:8080/api/invoices/my-invoices',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setInvoices(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      setLoading(false);
    }
  };

  const handleDownloadPDF = async (invoiceId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:8080/api/invoices/${invoiceId}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob',
        }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Invoice-${invoiceId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Error downloading invoice');
    }
  };

  if (loading) {
    return <div className="loading">Loading invoices...</div>;
  }

  return (
    <div className="invoices-container">
      <h1>📄 My Invoices</h1>

      {selectedInvoice ? (
        <div className="invoice-detail">
          <button className="btn-back" onClick={() => setSelectedInvoice(null)}>
            ← Back to Invoices
          </button>

          <div className="invoice-preview">
            <div className="invoice-header">
              <h2>Invoice</h2>
              <p className="invoice-number">{selectedInvoice.invoiceNumber}</p>
            </div>

            <div className="invoice-info">
              <div className="info-block">
                <h4>Invoice Details</h4>
                <p><strong>Tracking ID:</strong> {selectedInvoice.trackingId}</p>
                <p><strong>Invoice Number:</strong> {selectedInvoice.invoiceNumber}</p>
                <p><strong>Generated:</strong> {new Date(selectedInvoice.generatedAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="invoice-breakdown">
              <h4>Price Breakdown</h4>
              <div className="breakdown-row">
                <span>Base Price</span>
                <span>₹{selectedInvoice.basePrice}</span>
              </div>
              {selectedInvoice.insuranceCharge > 0 && (
                <div className="breakdown-row">
                  <span>Insurance</span>
                  <span>₹{selectedInvoice.insuranceCharge.toFixed(2)}</span>
                </div>
              )}
              {selectedInvoice.discountAmount > 0 && (
                <div className="breakdown-row discount">
                  <span>Discount</span>
                  <span>-₹{selectedInvoice.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="breakdown-row">
                <span>Tax (18% GST)</span>
                <span>₹{selectedInvoice.taxAmount.toFixed(2)}</span>
              </div>
              <div className="breakdown-row total">
                <span>Total Amount</span>
                <span>₹{selectedInvoice.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="invoice-actions">
              <button
                className="btn-download"
                onClick={() => handleDownloadPDF(selectedInvoice.invoiceId)}
              >
                📥 Download PDF
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="invoices-list">
          {invoices.length === 0 ? (
            <p className="no-data">No invoices yet. Book a courier to generate an invoice.</p>
          ) : (
            <table className="invoices-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Tracking ID</th>
                  <th>Total Amount</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map(invoice => (
                  <tr key={invoice.invoiceId}>
                    <td>{invoice.invoiceNumber}</td>
                    <td>{invoice.trackingId}</td>
                    <td>₹{invoice.totalAmount.toFixed(2)}</td>
                    <td>{new Date(invoice.generatedAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn-view"
                        onClick={() => setSelectedInvoice(invoice)}
                      >
                        View
                      </button>
                      <button
                        className="btn-download"
                        onClick={() => handleDownloadPDF(invoice.invoiceId)}
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
