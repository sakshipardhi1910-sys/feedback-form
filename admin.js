const feedbackTableBody = document.getElementById('feedbackTableBody');
const adminMessage = document.getElementById('adminMessage');
const API_BASE_URL = window.location.protocol === 'file:' ? 'http://localhost:5000' : '';

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch (err) {
    return value;
  }
}

async function fetchFeedback() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/feedback`);
    const data = await response.json();
    if (!response.ok) {
      adminMessage.textContent = 'Unable to load feedback data.';
      return;
    }
    renderTable(data);
  } catch (error) {
    adminMessage.textContent = 'Network error loading feedback.';
  }
}

function renderTable(items) {
  if (!items.length) {
    feedbackTableBody.innerHTML = '<tr><td colspan="6">No feedback submitted yet.</td></tr>';
    return;
  }

  feedbackTableBody.innerHTML = items
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.email)}</td>
          <td>${escapeHtml(item.feedback)}</td>
          <td>${escapeHtml(String(item.rating))}</td>
          <td>${formatDate(item.date)}</td>
          <td><button class="delete-button" data-id="${escapeHtml(item.id)}">Delete</button></td>
        </tr>
      `
    )
    .join('');

  document.querySelectorAll('.delete-button').forEach((button) => {
    button.addEventListener('click', () => handleDelete(button.dataset.id));
  });
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function handleDelete(id) {
  if (!confirm('Delete this feedback entry?')) return;
  try {
    const response = await fetch(`${API_BASE_URL}/api/feedback/${id}`, { method: 'DELETE' });
    const result = await response.json();
    if (!response.ok) {
      adminMessage.textContent = result.error || 'Unable to delete entry.';
      return;
    }
    adminMessage.textContent = 'Feedback deleted successfully.';
    fetchFeedback();
  } catch (error) {
    adminMessage.textContent = 'Network error deleting feedback.';
  }
}

fetchFeedback();
