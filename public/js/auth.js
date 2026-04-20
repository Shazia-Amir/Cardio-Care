// public/js/auth.js
document.addEventListener('DOMContentLoaded', () => {
  redirectIfLoggedIn();

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = loginForm.querySelector('button[type=submit]');
      const origText = btn.innerHTML;
      btn.innerHTML = '<span class="loader"></span> Signing in...';
      btn.disabled = true;

      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      const res = await apiCall('POST', '/auth/login', { email, password });
      btn.innerHTML = origText; btn.disabled = false;

      if (res && res.success) {
        setToken(res.token);
        setUser(res.data);
        showToast('Welcome back! Redirecting...', 'success');
        setTimeout(() => window.location.href = '/dashboard.html', 800);
      } else {
        showToast(res?.message || 'Login failed', 'error');
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = registerForm.querySelector('button[type=submit]');
      const origText = btn.innerHTML;
      btn.innerHTML = '<span class="loader"></span> Creating account...';
      btn.disabled = true;

      const pw = document.getElementById('password').value;
      const pw2 = document.getElementById('password2').value;
      if (pw !== pw2) { showToast('Passwords do not match', 'error'); btn.innerHTML = origText; btn.disabled = false; return; }

      const data = {
        name:     document.getElementById('name').value,
        email:    document.getElementById('email').value,
        password: pw,
        age:      document.getElementById('age')?.value,
        gender:   document.getElementById('gender')?.value,
        phone:    document.getElementById('phone')?.value,
      };

      const res = await apiCall('POST', '/auth/register', data);
      btn.innerHTML = origText; btn.disabled = false;

      if (res && res.success) {
        setToken(res.token);
        setUser(res.data);
        showToast('Account created! Welcome to CARDIO CARE', 'success');
        setTimeout(() => window.location.href = '/dashboard.html', 800);
      } else {
        showToast(res?.message || 'Registration failed', 'error');
      }
    });
  }
});
