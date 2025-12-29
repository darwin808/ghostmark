// GhostMark Background Service Worker

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Initialize empty names array on first install
    chrome.storage.sync.set({ ghostmarkNames: [] });
    console.log('GhostMark installed');
  }
});

// Listen for storage changes and notify all tabs
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.ghostmarkNames) {
    const newNames = changes.ghostmarkNames.newValue || [];

    // Notify all tabs about the change
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, {
            type: 'GHOSTMARK_UPDATE',
            names: newNames
          }).catch(() => {
            // Tab might not have content script loaded
          });
        }
      });
    });
  }
});
