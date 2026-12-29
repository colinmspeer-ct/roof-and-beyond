// Staff portal home: show who is signed in. Auth itself is enforced by the server.
(function () {
  fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' })
    .then(function (r) {
      if (r.status === 401) {
        location.replace('/login?next=' + encodeURIComponent(location.pathname));
        return null;
      }
      return r.json();
    })
    .then(function (me) {
      if (!me) return;
      var el = document.getElementById('whoEmail');
      el.textContent = me.email;
      el.title = me.email;
      if (me.name) document.getElementById('hello').textContent = 'Signed in as ' + me.name + '.';
    })
    .catch(function () {});
})();
