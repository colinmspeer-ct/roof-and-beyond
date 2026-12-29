// Staff portal sign-in. Posts JSON to /api/login; the server sets an HttpOnly session cookie.
(function () {
  var form = document.getElementById('loginForm');
  var err = document.getElementById('loginError');
  var note = document.getElementById('loginNote');
  var btn = document.getElementById('loginBtn');
  var params = new URLSearchParams(location.search);
  var next = params.get('next') || '/portal';
  if (!/^\/(?![\/\\])/.test(next)) next = '/portal';
  if (params.get('signed_out')) {
    note.textContent = 'You have been signed out.';
    note.hidden = false;
  } else if (params.get('reset')) {
    note.textContent = 'Your password was changed. Sign in with your new password.';
    note.hidden = false;
  }
  function showError(msg) {
    note.hidden = true;
    err.textContent = msg;
    err.hidden = false;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('email').value.trim();
    var password = document.getElementById('password').value;
    if (!email || !password) return showError('Enter your email and password.');
    err.hidden = true;
    btn.disabled = true;
    btn.textContent = 'Signing in…';
    fetch('/api/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ email: email, password: password, next: next }),
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; });
      })
      .then(function (res) {
        if (res.ok && res.d.ok) {
          location.replace(res.d.next || '/portal');
          return;
        }
        showError(res.d.error || 'Incorrect email or password.');
        document.getElementById('password').value = '';
        document.getElementById('password').focus();
      })
      .catch(function () { showError('Could not reach the server. Check your connection and try again.'); })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = 'Sign in';
      });
  });
})();
