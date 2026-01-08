console.log("✅ script.js loaded");

document.addEventListener("DOMContentLoaded", () => {

  /* ================= USER LOGIN ================= */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const cardId = document.getElementById('loginCardId')?.value.trim();
      const password = document.getElementById('loginPassword')?.value.trim();
      console.log("Attempting user login:", cardId);

      try {
        const response = await fetch('http://localhost:3000/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cardId, password })
        }); // <-- fixed missing parenthesis
        const result = await response.json();
        console.log("User login result:", result);

        if (result.success) {
          localStorage.setItem('user', JSON.stringify(result.user));
          window.location.href = 'shop.html';
        } else {
          alert(result.message || '⚠️ Invalid card ID or password');
        }
      } catch (err) {
        console.error('❌ User login error:', err);
        alert('Server error during login');
      }
    });
  }

  /* ================= EMPLOYEE LOGIN ================= */
  const employeeForm = document.getElementById('employeeForm');
  if (employeeForm) {
    employeeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const empId = document.getElementById('employeeId')?.value.trim();
      const password = document.getElementById('employeePassword')?.value.trim();
      console.log("Attempting employee login:", empId);

      try {
        const response = await fetch('http://localhost:3000/api/employee-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ empId, password })
        });
        const result = await response.json();
        console.log("Employee login result:", result);

        if (result.success) {
          localStorage.setItem('employee', JSON.stringify(result.employee));
          window.location.href = 'employee.html';
        } else {
          alert(result.message || '⚠️ Invalid employee ID or password');
        }
      } catch (err) {
        console.error('❌ Employee login error:', err);
        alert('Server error during employee login');
      }
    });
  }

  /* ================= USER SIGNUP ================= */
  const registerForm = document.getElementById('signupForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const cardId = document.getElementById('signupCardId')?.value.trim();
      const password = document.getElementById('signupPassword')?.value.trim();
      const name = document.getElementById('signupName')?.value.trim();
      const ward = parseInt(document.getElementById('signupWard')?.value) || 0;
      const shop = document.getElementById('signupShop')?.value.trim();
      console.log("Attempting signup:", cardId);

      try {
        const response = await fetch('http://localhost:3000/api/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cardId, password, name, ward, shop })
        });
        const result = await response.json();
        console.log("Signup result:", result);

        if (result.success) {
          alert('✅ Registration successful! Please login.');
          registerForm.reset();
          toggleForms(false);
        } else {
          alert('⚠️ Registration failed: ' + result.message);
        }
      } catch (err) {
        console.error('❌ Register error:', err);
        alert('Server error during registration');
      }
    });
  }

  /* ================= TOGGLE LOGIN/SIGNUP ================= */
  document.getElementById('showRegister')?.addEventListener('click', (e) => {
    e.preventDefault();
    toggleForms(true);
  });
  document.getElementById('backToLogin')?.addEventListener('click', (e) => {
    e.preventDefault();
    toggleForms(false);
  });

  function toggleForms(showRegister) {
    document.getElementById('loginForm').style.display = showRegister ? 'none' : 'block';
    document.getElementById('signupForm').style.display = showRegister ? 'block' : 'none';
    document.getElementById('backToLogin').style.display = showRegister ? 'block' : 'none';
  }

  /* ================= SHOP PAGE ================= */
  const shopDetails = document.getElementById('shopDetails');
  if (shopDetails) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) window.location.href = 'index.html';
    else initShopPage(user);
  }

  /* ================= ORDER PAGE ================= */
  const orderForm = document.getElementById('orderForm');
  if (orderForm) {
    orderForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user) return alert('User not found!');

      const items = [];
      const prices = { rice: 25, sugar: 40, wheat: 30, oil: 100 };
      ['rice', 'sugar', 'wheat', 'oil'].forEach(item => {
        const qty = parseInt(document.getElementById(item)?.value) || 0;
        if (qty > 0) items.push({ name: item, qty, price: prices[item] });
      });

      if (items.length === 0) return alert('Please select at least one item!');

      const total = items.reduce((acc, i) => acc + i.qty * i.price, 0);

      try {
        const res = await fetch('http://localhost:3000/api/receipts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.cardId,
            userName: user.name,
            shop: user.shop,
            ward: user.ward,
            slot: user.slot,
            items,
            total
          })
        });
        const result = await res.json();
        console.log("Receipt saved:", result);
        if (result.success) {
          alert("✅ Receipt saved successfully!");
          window.location.href = 'receipt.html';
        } else alert("❌ Failed to save receipt");
      } catch (err) {
        console.error("❌ Error saving receipt:", err);
        alert("Server error");
      }
    });
  }

  /* ================= RECEIPT PAGE ================= */
  const receiptDetails = document.getElementById('receiptDetails');
  if (receiptDetails) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) window.location.href = 'index.html';
    else {
      fetch(`http://localhost:3000/api/receipts/${user.cardId}`)
        .then(res => res.json())
        .then(data => {
          console.log("Fetched receipts:", data);
          if (data.success && data.receipts.length > 0) {
            const receiptsHtml = data.receipts.map((r, index) => {
              const itemsHtml = r.items.map(i => `<p>${i.name} - ${i.qty} × ₹${i.price} = ₹${i.qty * i.price}</p>`).join('');
              return `
                <div id="receipt-${index}" class="receipt-card">
                  <h3>${user.name}</h3>
                  <p><b>Shop:</b> ${user.shop}</p>
                  <p><b>Ward:</b> ${user.ward}</p>
                  <p><b>Time Slot:</b> ${r.slot || "N/A"}</p>
                  <p><b>Date:</b> ${new Date(r.timestamp).toLocaleString()}</p>
                  <hr>
                  ${itemsHtml}
                  <hr>
                  <h4>Total: ₹${r.total}</h4>
                  <button onclick="downloadReceipt('receipt-${index}')">Download PDF</button>
                </div>
              `;
            }).join('');
            receiptDetails.innerHTML = receiptsHtml;
          } else receiptDetails.innerHTML = `<p>No receipts found.</p>`;
        })
        .catch(err => console.error("❌ Error fetching receipts:", err));
    }
  }

});

/* ================= Download PDF ================= */
function downloadReceipt(receiptId) {
  const receiptContent = document.getElementById(receiptId);
  const printWindow = window.open('', '', 'width=800,height=600');
  printWindow.document.write('<html><head><title>Receipt</title>');
  printWindow.document.write('<link rel="stylesheet" href="style.css">');
  printWindow.document.write('</head><body>');
  printWindow.document.write(receiptContent.innerHTML);
  printWindow.document.write('</body></html>');
  printWindow.document.close();
  printWindow.print();
}
