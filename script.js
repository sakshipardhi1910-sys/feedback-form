const form = document.getElementById('feedbackForm');
const formMessage = document.getElementById('formMessage');
const popup = document.getElementById('successPopup');
const popupMessage = document.getElementById('popupMessage');
const closePopup = document.getElementById('closePopup');
const submitButton = form ? form.querySelector('button[type="submit"]') : null;
const API_BASE_URL = window.location.protocol === 'file:' ? 'http://localhost:5000' : '';

/**
 * Validate an email address using a simple but reliable regex.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

/**
 * Get the selected rating value from the radio input group.
 * @returns {string|null}
 */
function getSelectedRating() {
  const selected = document.querySelector('input[name="rating"]:checked');
  return selected ? selected.value : null;
}

/**
 * Display an error message below the form.
 * @param {string} message
 */
function showError(message) {
  formMessage.textContent = message;
  formMessage.className = 'form-message error';
}

/**
 * Display a success message below the form.
 * @param {string} message
 */
function showSuccess(message) {
  formMessage.textContent = message;
  formMessage.className = 'form-message success';
}

/**
 * Clear the form message state.
 */
function clearMessage() {
  formMessage.textContent = '';
  formMessage.className = 'form-message';
}

/**
 * Show the success popup with a custom message.
 * @param {string} message
 */
function showSuccessPopup(message) {
  popupMessage.textContent = message;
  popup.classList.remove('hidden');
}

/**
 * Handle the form submission with validation and fetch POST request.
 * @param {SubmitEvent} event
 */
async function handleFormSubmit(event) {
  event.preventDefault();
  clearMessage();

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const feedbackInput = document.getElementById('feedback');

  if (!nameInput || !emailInput || !feedbackInput) {
    showError('The feedback form is missing required fields.');
    return;
  }

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const feedback = feedbackInput.value.trim();
  const rating = getSelectedRating();

  if (!name) {
    showError('Please enter your name.');
    return;
  }

  if (!email) {
    showError('Please enter your email address.');
    return;
  }

  if (!isValidEmail(email)) {
    showError('Please enter a valid email address.');
    return;
  }

  if (!rating) {
    showError('Please select a rating from 1 to 5 stars.');
    return;
  }

  if (feedback.length < 10) {
    showError('Please share feedback with at least 10 characters.');
    return;
  }

  try {
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Submitting...';
    }

    const response = await fetch(`${API_BASE_URL}/submit-feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, feedback, rating }),
    });

    const result = await response.json();

    if (!response.ok) {
      const message = result.errors ? result.errors.join(' ') : 'Unable to submit feedback. Please try again.';
      showError(message);
      return;
    }

    form.reset();
    showSuccess('Feedback submitted successfully.');
    showSuccessPopup(`Thank you, ${name}! Your feedback has been received.`);
  } catch (error) {
    showError('Unable to submit feedback. Please try again later.');
    console.error('Feedback submit error:', error);
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = 'Submit Feedback';
    }
  }
}

if (form && formMessage && popup && popupMessage) {
  form.addEventListener('submit', handleFormSubmit);
} else {
  console.error('Feedback form setup error: required page elements were not found.');
}

if (closePopup && popup) {
  closePopup.addEventListener('click', function () {
    popup.classList.add('hidden');
  });
}

if (popup) {
  popup.addEventListener('click', function (event) {
    if (event.target === popup) {
      popup.classList.add('hidden');
    }
  });
}
