const accountNavLink = document.querySelector('#account-nav-link');

if (accountNavLink) {
  const isSignedIn = Boolean(sessionStorage.getItem('reviveHubSession'));
  accountNavLink.href = isSignedIn ? './profile.html' : './account.html';
  accountNavLink.textContent = isSignedIn ? 'Profile' : 'Account';
}
