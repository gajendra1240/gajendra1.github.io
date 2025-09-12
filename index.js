const ORDERS_KEY = 'bookstoreOrders';

// Generate a random 4-digit OTP code as string
function generateOtpCode() {
  return String(Math.floor(1000 + Math.random() * 9000)); // ensures 4 digits
}

// Save new order with OTP sent to student phone
// Params:
// books (array), student ({name, email, phone}), paymentMode ('cod' or 'upi'), paymentScreenshotUrl (base64 or '')
// Returns: saved order object (with OTP)
function placeOrder(books, student, paymentMode, paymentScreenshotUrl = '') {
  const orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  const otpCode = generateOtpCode();
  const newOrder = {
    id: Date.now(),          // unique order ID (timestamp)
    books,
    student,
    paymentMode,
    paymentScreenshotUrl,
    completed: false,
    otpCode,                 // assigned OTP
    otpVerified: false,      // OTP not yet verified
    timestamp: new Date().toISOString()
  };
  orders.push(newOrder);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

  // Simulate sending OTP to student's phone (return OTP)
  // Replace this with actual SMS API integration if backend present
  return otpCode;
}

// Get orders; optionally by completion or otp verification status
function getOrders({completed = null, otpVerified = null} = {}) {
  let orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  if (completed !== null) {
    orders = orders.filter(o => o.completed === completed);
  }
  if (otpVerified !== null) {
    orders = orders.filter(o => o.otpVerified === otpVerified);
  }
  return orders;
}

// Mark order as completed (delivered)
function markOrderCompleted(orderId) {
  const orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx !== -1) {
    orders[idx].completed = true;
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }
}

// Verify OTP entered by student for delivery confirmation
// Returns true if correct, false otherwise
function verifyOrderOtp(orderId, enteredOtp) {
  const orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx === -1) return false;
  if (orders[idx].otpCode === enteredOtp) {
    orders[idx].otpVerified = true;
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return true;
  }
  return false;
}

// Example helper: render orders in seller portal (reuse your renderOrders method)
function renderOrders(containerEl, orders, onMarkCompleted) {
  containerEl.innerHTML = '';
  if (orders.length === 0) {
    containerEl.innerHTML = '<p>No orders found.</p>';
    return;
  }
  orders.forEach(order => {
    const div = document.createElement('div');
    div.className = 'order-card';
    const booksHtml = order.books.map(b => `<p><b>${b.title}</b> - ₹${b.price}</p>`).join('');
    let payInfo = `<p>Payment: ${order.paymentMode === 'cod' ? 'Cash on Delivery' : 'UPI Payment'}</p>`;
    if(order.paymentMode === 'upi' && order.paymentScreenshotUrl) {
      payInfo += `<p>Payment Screenshot:</p><img src="${order.paymentScreenshotUrl}" alt="Payment Screenshot" style="max-width:100%; border-radius:12px; margin-top:6px;" />`;
    }
    let otpStatus = `<p>OTP Verified: ${order.otpVerified ? 'Yes' : 'No'}</p>`;

    div.innerHTML = `
      <h4>Order #${new Date(order.timestamp).toLocaleString()}</h4>
      ${booksHtml}
      <p>Student: ${order.student.name} (${order.student.phone})</p>
      ${payInfo}
      ${otpStatus}
    `;

    if(!order.completed) {
      const btn = document.createElement('button');
      btn.textContent = 'Mark Completed';
      btn.className = 'complete-btn';
      btn.onclick = () => {
        onMarkCompleted(order.id);
      };
      div.appendChild(btn);
    }

    containerEl.appendChild(div);
  });
}
const otp = placeOrder(selectedBooks, userData, paymentMode, paymentScreenshot);
alert(`Your order OTP is: ${otp}. It will be sent to your phone ${userData.phone} for delivery confirmation.`);
const incompleteOrders = getOrders({ completed: false });
renderOrders(document.getElementById('ordersContainer'), incompleteOrders, (orderId) => {
  markOrderCompleted(orderId);
  // Re-render orders after marking completed
  loadSellerOrders();
});
const completedOrders = getOrders({ completed: true });
renderOrders(document.getElementById('ordersContainer'), completedOrders);
const otpCorrect = verifyOrderOtp(orderId, enteredOtp);
if(otpCorrect) {
  alert("OTP verified, delivery confirmed");
  // You can mark order completed here or separately
} else {
  alert("Wrong OTP, please retry");
}
