import detailsData from '../Data/details.js';
import { getSignedInEmail } from './account-store.js';

const heroH1 = document.querySelector('.hero .text h1');
const heroH2 = document.querySelector('.hero .text h2');
const partnerText = document.querySelector('.partner-text h1');
const urlParams = new URLSearchParams(window.location.search);
const type = urlParams.get('m') === 'Donate' ? 'Donate' : 'Sell';
const backBtn = document.querySelector('.back-btn');
const hero = document.querySelector('.hero');
const main = document.querySelector('main');
const sections = Array.from(main.children);
const deviceCards = document.querySelectorAll('.device .card');
const detailFields = document.querySelectorAll('.details input[required]');
const photoInput = document.querySelector('#device-photo');
const descriptionInput = document.querySelector('#device-description');
const conditionChoices = document.querySelectorAll('.choices input[name="condition"]');
const deliveryChoices = document.querySelectorAll('.method-choice input[name="method"]');
const submissionButton = document.querySelector('.pickup .confirm');
const submissionMessage = document.querySelector('#submission-message');
let currentTranslate = 0;
let currentStep = 0;
let selectedDevice = '';
const steps = document.getElementsByClassName('steps');

function ensureSignedIn() {
  if (getSignedInEmail()) {
    return true;
  }

  sessionStorage.setItem('reviveHubPendingAction', type);
  window.location.replace('./account.html?mode=login');
  return false;
}

ensureSignedIn();

function setStepMessage(id, message) {
  const messageElement = document.querySelector(`#${id}`);
  messageElement.textContent = message;
  messageElement.hidden = !message;
}

function showCurrentStep() {
  currentStep = -1 * (currentTranslate / 100);
  for (let index = 0; index < steps.length; index += 1) {
    steps[index].classList.remove('crr-step');
  }
  steps[currentStep].classList.add('crr-step');
  showHero();
}

function showCheckedSteps() {
  const labels = document.getElementsByClassName('tick');
  for (let index = 0; index < currentStep; index += 1) {
    steps[index].checked = true;
    labels[index].textContent = '\u2713';
  }
}

function showHero() {
  const currentDetails = detailsData[currentStep];
  heroH1.textContent = currentDetails.heroSubhead;
  heroH2.innerHTML = `${currentDetails.heroHead} <b>${currentDetails.heroEx}</b>`;
  partnerText.textContent = currentDetails.text;

  if (currentStep === 0) {
    heroH2.innerHTML = `${type} <b>?</b>`;
  }
}

function advanceToNextStep() {
  currentTranslate -= 100;
  main.style.transform = `translateX(${currentTranslate}%)`;
  showBackButton();
  showCurrentStep();
  showCheckedSteps();
}

function getDetailsError() {
  for (const field of detailFields) {
    if (!field.value.trim() || !field.checkValidity()) {
      const label = field.closest('.input-container').querySelector('h2').textContent.toLowerCase();
      return { field, message: `Enter a valid ${label} to continue.` };
    }
  }
  return null;
}

function validateDetails() {
  const error = getDetailsError();
  if (error) {
    setStepMessage('details-message', error.message);
    error.field.focus();
    error.field.reportValidity();
    return false;
  }
  setStepMessage('details-message', '');
  return true;
}

function getConditionError() {
  if (!photoInput.files.length) {
    return { field: photoInput, message: 'Choose a photo of your device to continue.' };
  }
  if (!photoInput.files[0].type.startsWith('image/')) {
    return { field: photoInput, message: 'Choose a valid image file.' };
  }
  if (!descriptionInput.value.trim() || !descriptionInput.checkValidity()) {
    return { field: descriptionInput, message: 'Describe the device, or enter “No known issues”.' };
  }
  if (!document.querySelector('.choices input[name="condition"]:checked')) {
    return { field: null, message: 'Select the overall condition of your device.' };
  }
  return null;
}

function validateCondition() {
  const error = getConditionError();
  const choices = document.querySelector('.choices');
  if (error) {
    setStepMessage('condition-message', error.message);
    choices.setAttribute('aria-invalid', String(!document.querySelector('.choices input[name="condition"]:checked')));
    if (error.field) {
      error.field.focus();
      if (error.field === descriptionInput) {
        error.field.reportValidity();
      }
    }
    return false;
  }
  choices.removeAttribute('aria-invalid');
  setStepMessage('condition-message', '');
  return true;
}

function validateDeliveryMethod() {
  const selectedMethod = document.querySelector('.method-choice input[name="method"]:checked');
  if (!selectedMethod) {
    setStepMessage('pickup-message', 'Choose doorstep pickup or a drop-off center before submitting.');
    return false;
  }
  setStepMessage('pickup-message', '');
  return true;
}

function showBackButton() {
  backBtn.style.display = currentTranslate === 0 ? 'none' : 'flex';
}

heroH1.textContent = '';
showCurrentStep();
showBackButton();

gsap.to(hero, {
  opacity: 0,
  scrollTrigger: {
    trigger: '.hero',
    scroller: 'body',
    start: 'top 100px',
    end: 'top -5%',
    scrub: true
  }
});

deviceCards.forEach((card) => {
  card.addEventListener('click', () => {
    if (!ensureSignedIn() || currentStep !== 0) {
      return;
    }
    selectedDevice = card.querySelector('h4').textContent.trim();
    advanceToNextStep();
  });
});

document.querySelectorAll('.continue-btn').forEach((button) => {
  button.addEventListener('click', () => {
    if (!ensureSignedIn()) {
      return;
    }

    const sectionIndex = sections.indexOf(button.closest('section'));
    if (sectionIndex !== currentStep) {
      return;
    }

    if (currentStep === 1 && !validateDetails()) {
      return;
    }
    if (currentStep === 2 && !validateCondition()) {
      return;
    }

    advanceToNextStep();
  });
});

detailFields.forEach((field) => {
  field.addEventListener('input', () => {
    if (!getDetailsError()) {
      setStepMessage('details-message', '');
    }
  });
});

photoInput.addEventListener('change', () => {
  const fileName = photoInput.files[0]?.name;
  if (fileName) {
    photoInput.labels[0].querySelector('h3').textContent = fileName;
  }
  if (!getConditionError()) {
    setStepMessage('condition-message', '');
  }
});

descriptionInput.addEventListener('input', () => {
  if (!getConditionError()) {
    setStepMessage('condition-message', '');
  }
});

conditionChoices.forEach((choice) => {
  choice.addEventListener('change', () => {
    if (!getConditionError()) {
      setStepMessage('condition-message', '');
      document.querySelector('.choices').removeAttribute('aria-invalid');
    }
  });
});

deliveryChoices.forEach((choice) => {
  choice.addEventListener('change', () => setStepMessage('pickup-message', ''));
});

backBtn.addEventListener('click', () => {
  if (currentStep === 0) {
    return;
  }
  currentTranslate += 100;
  main.style.transform = `translateX(${currentTranslate}%)`;
  showBackButton();
  showCurrentStep();
});

submissionButton.addEventListener('click', () => {
  if (!ensureSignedIn() || currentStep !== 4 || !validateDeliveryMethod()) {
    return;
  }

  const selectedCondition = document.querySelector('.choices input[name="condition"]:checked');
  const selectedMethod = document.querySelector('.method-choice input[name="method"]:checked');
  const signedInEmail = sessionStorage.getItem('reviveHubSession');

  try {
    const storedSubmissions = localStorage.getItem('reviveHubSubmissions');
    const submissions = storedSubmissions ? JSON.parse(storedSubmissions) : [];
    if (!Array.isArray(submissions)) {
      throw new Error('Saved submission history is invalid. Please check your browser storage.');
    }

    const submission = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      email: signedInEmail,
      type,
      device: selectedDevice,
      brand: document.querySelector('[name="brand"]').value.trim(),
      model: document.querySelector('[name="model"]').value.trim(),
      ramStorage: document.querySelector('[name="ramStorage"]').value.trim(),
      yearsUsed: Number(document.querySelector('[name="yearsUsed"]').value),
      photoName: photoInput.files[0].name,
      description: descriptionInput.value.trim(),
      condition: selectedCondition.value,
      deliveryMethod: selectedMethod.value,
      status: 'Submitted',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('reviveHubSubmissions', JSON.stringify([...submissions, submission]));

    setStepMessage('pickup-message', '');
    submissionMessage.hidden = false;
    submissionMessage.replaceChildren(
      document.createTextNode(`Your ${type.toLowerCase()} request has been saved in this browser demo. The selected photo was not uploaded.`)
    );
    if (signedInEmail) {
      const profileLink = document.createElement('a');
      profileLink.href = './profile.html';
      profileLink.textContent = ' View your profile activity.';
      submissionMessage.append(profileLink);
    }
    submissionButton.textContent = 'Request saved';
    submissionButton.disabled = true;
  } catch (error) {
    setStepMessage(
      'pickup-message',
      error instanceof Error ? `Unable to save your request: ${error.message}` : 'Unable to save your request.'
    );
  }
});
