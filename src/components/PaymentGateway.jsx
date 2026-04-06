import React, { useState } from 'react';

const PaymentGateway = ({ isOpen, onClose, onSuccess, amount, placeName }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handlePay = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess();
    }, 2500);
  };

  const formatCardNumber = (value) => {
    return value.replace(/\W/gi, '').replace(/(.{4})/g, '$1 ').trim().substring(0, 19);
  };

  return (
    <div className="payment-overlay" onClick={onClose}>
      <div className="payment-card" onClick={e => e.stopPropagation()}>
        <div className="payment-header">
          <h2>Secure Checkout</h2>
          <p style={{ opacity: 0.7, fontSize: '0.9rem', marginTop: '5px' }}>Booking stay at {placeName}</p>
        </div>

        <div className="payment-body">
          <div className="card-preview">
            <div className="card-chip"></div>
            <div className="card-number-display">
              {cardNumber || '•••• •••• •••• ••••'}
            </div>
            <div className="card-info-row">
              <div>
                <span>Card Holder</span>
                <div style={{ fontSize: '1rem', marginTop: '4px', opacity: 1 }}>{name || 'YOUR NAME'}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span>Expires</span>
                <div style={{ fontSize: '1rem', marginTop: '4px', opacity: 1 }}>{expiry || 'MM/YY'}</div>
              </div>
            </div>
          </div>

          <form onSubmit={handlePay}>
            <div className="payment-input-group">
              <label>Cardholder Name</label>
              <input 
                type="text" 
                placeholder="Name on card" 
                required 
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
              />
            </div>

            <div className="payment-input-group">
              <label>Card Number</label>
              <input 
                type="text" 
                placeholder="4444 4444 4444 4444" 
                required 
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
              />
            </div>

            <div className="payment-row">
              <div className="payment-input-group" style={{ flex: 2 }}>
                <label>Expiry Date</label>
                <input 
                  type="text" 
                  placeholder="MM / YY" 
                  required 
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                />
              </div>
              <div className="payment-input-group" style={{ flex: 1 }}>
                <label>CVV</label>
                <input 
                  type="password" 
                  placeholder="•••" 
                  required 
                  maxLength="3"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="pay-now-btn" 
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <span className="loading-spinner"></span>
                  Processing Payment...
                </>
              ) : (
                <>🔒 Pay ₹{amount || '12,500'}</>
              )}
            </button>
          </form>

          <div className="secure-badge">
            <span>🛡️ SSL Secure Connection</span>
            <span>PCI-DSS Compliant</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentGateway;
