import {
  clearSignedInEmail,
  getSignedInEmail,
  readUsers,
  saveUsers
} from './account-store.js';

const profileForm = document.querySelector('#profile-form');
const profileMessage = document.querySelector('#profile-message');
const profileName = document.querySelector('#profile-name');
const profileInitial = document.querySelector('#profile-initial');
const activityList = document.querySelector('#activity-list');
const signedInEmail = getSignedInEmail();

if (!signedInEmail) {
  window.location.replace('./account.html?mode=login');
} else {
  try {
    const users = readUsers();
    const userIndex = users.findIndex((user) => user.email === signedInEmail);

    if (userIndex === -1) {
      clearSignedInEmail();
      window.location.replace('./account.html?mode=login');
    } else {
      const user = users[userIndex];
      const nameInput = profileForm.elements.namedItem('name');
      const emailInput = profileForm.elements.namedItem('email');
      const phoneInput = profileForm.elements.namedItem('phone');

      nameInput.value = user.name;
      emailInput.value = user.email;
      phoneInput.value = user.phone;
      profileName.textContent = user.name;
      profileInitial.textContent = user.name.trim().charAt(0).toUpperCase();

      profileForm.addEventListener('submit', (event) => {
        event.preventDefault();
        profileMessage.textContent = '';

        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        if (!name || !phone) {
          profileMessage.dataset.state = 'error';
          profileMessage.textContent = 'Enter your name and phone number before saving.';
          return;
        }

        const updatedUser = {
          ...user,
          name,
          phone
        };
        users[userIndex] = updatedUser;

        try {
          saveUsers(users);
          user.name = updatedUser.name;
          user.phone = updatedUser.phone;
          profileName.textContent = user.name;
          profileInitial.textContent = user.name.trim().charAt(0).toUpperCase();
          profileMessage.dataset.state = 'success';
          profileMessage.textContent = 'Your profile has been updated.';
        } catch (error) {
          profileMessage.dataset.state = 'error';
          profileMessage.textContent = error instanceof Error ? error.message : 'Unable to save your profile.';
        }
      });

      renderActivity(user.email);
    }
  } catch (error) {
    profileMessage.dataset.state = 'error';
    profileMessage.textContent = error instanceof Error ? error.message : 'Unable to load your profile.';
  }
}

function renderActivity(email) {
  const savedActivity = localStorage.getItem('reviveHubSubmissions');
  const activity = savedActivity ? JSON.parse(savedActivity) : [];

  if (!Array.isArray(activity)) {
    throw new Error('Saved activity data is invalid.');
  }

  const userActivity = activity.filter((item) =>
    item && typeof item.email === 'string' && item.email.toLowerCase() === email.toLowerCase()
  );

  if (!userActivity.length) {
    return;
  }

  activityList.replaceChildren();
  userActivity.forEach((item) => {
    const entry = document.createElement('article');
    entry.className = 'activity-entry';

    const title = document.createElement('h3');
    title.textContent = [item.type, item.device].filter(Boolean).join(' · ') || 'Device submission';

    const detail = document.createElement('p');
    const date = item.createdAt ? new Date(item.createdAt) : null;
    const dateLabel = date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : 'Date unavailable';
    detail.textContent = `${item.status || 'Submitted'} · ${dateLabel}`;

    entry.append(title, detail);
    activityList.append(entry);
  });
}

document.querySelectorAll('.sign-out-button').forEach((button) => {
  button.addEventListener('click', () => {
    clearSignedInEmail();
    window.location.assign('./account.html?mode=login');
  });
});
