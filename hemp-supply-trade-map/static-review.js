// A static host has no authenticated tracking. Never invent accounts or bid totals.
(() => {
  const unavailable = () => {
    const note = document.createElement('p');
    note.className = 'noticeN';
    note.setAttribute('role', 'note');
    note.textContent = 'Static preview: account tracking and staff reports are unavailable. Run the local NHA preview server for the fictional bid demonstration.';
    document.querySelector('main')?.prepend(note);
  };
  if (location.protocol === 'file:') unavailable();
  else fetch('api/me', { cache: 'no-store' })
    .then(response => response.ok ? response.json() : null)
    .then(account => { if (!account || typeof account.admin !== 'boolean') unavailable(); })
    .catch(unavailable);
})();
