import { useState } from 'react'
import { toast } from 'react-toastify'

const PaymentModal = ({ show, onClose, course, onPaymentSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [processing, setProcessing] = useState(false)

  const handlePayment = async (e) => {
    e.preventDefault()
    setProcessing(true)
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000))
      toast.success('Payment successful! You are now enrolled.')
      onPaymentSuccess()
      onClose()
    } catch (error) {
      toast.error('Payment failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  if (!show) return null

  const priceInINR = course?.price ? (course.price * 83).toFixed(0) : 0

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Complete Payment</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          
          <div className="modal-body">
            <div className="card mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <h6>{course?.title}</h6>
                    <small className="text-muted">by {course?.instructor?.first_name}</small>
                  </div>
                  <h4 className="text-primary">₹{priceInINR}</h4>
                </div>
              </div>
            </div>

            <form onSubmit={handlePayment}>
              <div className="mb-3">
                <div className="row">
                  <div className="col-4">
                    <div className={`card ${paymentMethod === 'card' ? 'border-primary' : ''}`}>
                      <div className="card-body text-center p-2">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="card"
                          checked={paymentMethod === 'card'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="form-check-input"
                        />
                        <div><i className="fas fa-credit-card"></i> Card</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className={`card ${paymentMethod === 'upi' ? 'border-primary' : ''}`}>
                      <div className="card-body text-center p-2">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="upi"
                          checked={paymentMethod === 'upi'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="form-check-input"
                        />
                        <div><i className="fas fa-mobile-alt"></i> UPI</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className={`card ${paymentMethod === 'netbanking' ? 'border-primary' : ''}`}>
                      <div className="card-body text-center p-2">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="netbanking"
                          checked={paymentMethod === 'netbanking'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="form-check-input"
                        />
                        <div><i className="fas fa-university"></i> Banking</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {paymentMethod === 'card' && (
                <div>
                  <input type="text" className="form-control mb-2" placeholder="Card Number" required />
                  <div className="row">
                    <div className="col-6">
                      <input type="text" className="form-control mb-2" placeholder="MM/YY" required />
                    </div>
                    <div className="col-6">
                      <input type="text" className="form-control mb-2" placeholder="CVV" required />
                    </div>
                  </div>
                  <input type="text" className="form-control mb-3" placeholder="Cardholder Name" required />
                </div>
              )}

              {paymentMethod === 'upi' && (
                <input type="text" className="form-control mb-3" placeholder="UPI ID (e.g., name@paytm)" required />
              )}

              {paymentMethod === 'netbanking' && (
                <select className="form-select mb-3" required>
                  <option value="">Select Bank</option>
                  <option value="sbi">State Bank of India</option>
                  <option value="hdfc">HDFC Bank</option>
                  <option value="icici">ICICI Bank</option>
                </select>
              )}

              <div className="d-flex justify-content-between">
                <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  {processing ? 'Processing...' : `Pay ₹${priceInINR}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentModal