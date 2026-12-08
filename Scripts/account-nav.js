const accountNavLink = document.querySelector('#account-nav-link');

if (accountNavLink) {
  const isSignedIn = Boolean(sessionStorage.getItem('reviveHubSession'));
  const label = isSignedIn ? 'Profile' : 'Account';
  accountNavLink.href = isSignedIn ? './profile.html' : './account.html';
  accountNavLink.setAttribute('aria-label', label);
  accountNavLink.querySelector('span').textContent = label;
}
