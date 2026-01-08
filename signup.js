document.getElementById('signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const cardId = document.getElementById('cardId').value;
  const password = document.getElementById('password').value;
  const name = document.getElementById('name').value;
  const ward = document.getElementById('ward').value;
  const shop = document.getElementById('shop').value;

  try {
    const response = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardId, password, name, ward, shop })
    });

    const result = await response.json();

    if (result.success) {
      alert('✅ Account created successfully! You can now login.');
      window.location.href = 'login.html';
    } else {
      alert('⚠️ ' + result.message);
    }
  } catch (error) {
    console.error('Signup error:', error);
    alert('❌ Server error. Please try again.');
  }
});
