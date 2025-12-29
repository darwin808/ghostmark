// GhostMark Popup Script

const nameInput = document.getElementById('nameInput');
const addBtn = document.getElementById('addBtn');
const nameList = document.getElementById('nameList');
const countEl = document.getElementById('count');
const clearAllBtn = document.getElementById('clearAllBtn');

let names = [];

// Load names from storage
async function loadNames() {
  const result = await chrome.storage.sync.get(['ghostmarkNames']);
  names = result.ghostmarkNames || [];
  renderList();
}

// Save names to storage
async function saveNames() {
  await chrome.storage.sync.set({ ghostmarkNames: names });
  notifyContentScripts();
}

// Notify all tabs to update highlighting
async function notifyContentScripts() {
  const tabs = await chrome.tabs.query({});
  tabs.forEach(tab => {
    if (tab.id) {
      chrome.tabs.sendMessage(tab.id, {
        type: 'GHOSTMARK_UPDATE',
        names: names
      }).catch(() => {
        // Tab might not have content script loaded, ignore
      });
    }
  });
}

// Add a new name
function addName() {
  const name = nameInput.value.trim();

  if (!name) return;

  // Check for duplicates (case-insensitive)
  if (names.some(n => n.toLowerCase() === name.toLowerCase())) {
    nameInput.value = '';
    return;
  }

  names.push(name);
  nameInput.value = '';
  saveNames();
  renderList();
}

// Delete a name
function deleteName(index) {
  names.splice(index, 1);
  saveNames();
  renderList();
}

// Clear all names
function clearAll() {
  if (names.length === 0) return;
  names = [];
  saveNames();
  renderList();
}

// Render the list
function renderList() {
  countEl.textContent = names.length;

  // Toggle clear button visibility
  if (names.length === 0) {
    clearAllBtn.classList.add('hidden');
  } else {
    clearAllBtn.classList.remove('hidden');
  }

  if (names.length === 0) {
    nameList.innerHTML = '<li class="empty-state">No names added yet</li>';
    return;
  }

  nameList.innerHTML = names.map((name, index) => `
    <li class="name-item">
      <span class="name-text">${escapeHtml(name)}</span>
      <button class="delete-btn" data-index="${index}" title="Remove">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </li>
  `).join('');

  // Add delete event listeners
  nameList.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = parseInt(btn.dataset.index, 10);
      deleteName(index);
    });
  });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Event listeners
addBtn.addEventListener('click', addName);

nameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    addName();
  }
});

clearAllBtn.addEventListener('click', clearAll);

// Initialize
loadNames();
