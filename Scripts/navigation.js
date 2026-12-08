const navigationItems = {
  home: document.querySelector('.nav-home'),
  centers: document.querySelector('.nav-centers'),
  impact: document.querySelector('.nav-impact'),
  contact: document.querySelector('.nav-contact')
};
const navigationToggle = document.querySelector('.nav-toggle');
const navigationLinks = Object.entries(navigationItems);

function updateSelectedNavigation() {
  const hash = window.location.hash;
  const path = window.location.pathname.toLowerCase();
  const isProfilePage = path.endsWith('/account.html') || path.endsWith('/profile.html');
  let selected = isProfilePage ? null : 'home';

  if(!isProfilePage && hash === '#how-it-works'){
    selected = 'centers';
  } else if(!isProfilePage && hash === '#impact-container'){
    selected = 'impact';
  } else if(!isProfilePage && (path.endsWith('/contact.html') || hash === '#contact')){
    selected = 'contact';
  }

  navigationLinks.forEach(([name, item]) => {
    const isSelected = name === selected;
    item.classList.toggle('nav-current', isSelected);
    item.classList.toggle('other', !isSelected);
    item.classList.remove('open');

    const link = item.querySelector('a');
    if(isSelected){
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });

  const toggleHost = navigationItems[selected] || navigationItems.home;
  if (!selected) {
    toggleHost.classList.add('nav-current');
    toggleHost.classList.remove('other');
  }
  toggleHost.append(navigationToggle);
  navigationToggle.setAttribute('aria-expanded', 'false');
}

navigationToggle.addEventListener('click', () => {
  const isExpanded = navigationToggle.getAttribute('aria-expanded') === 'true';
  document.querySelectorAll('.navs ul .other').forEach((item) => {
    item.classList.toggle('open', !isExpanded);
  });
  navigationToggle.setAttribute('aria-expanded', String(!isExpanded));
});

window.addEventListener('hashchange', updateSelectedNavigation);
updateSelectedNavigation();

document.querySelectorAll('footer li').forEach((item) => {
  const anchor = item.querySelector('a');
  const label = anchor ? anchor.innerText : item.innerText;
  const content = `<i class="fa-solid fa-angle-right"></i> ${label}`;

  if(anchor){
    anchor.innerHTML = content;
  } else {
    item.innerHTML = content;
  }
});
