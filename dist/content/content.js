// GhostMark Content Script
// Highlights saved names/keywords on every webpage

let ghostmarkNames = [];
let observer = null;

// Get saved names from storage
async function loadNames() {
  const result = await chrome.storage.sync.get(['ghostmarkNames']);
  ghostmarkNames = result.ghostmarkNames || [];
  return ghostmarkNames;
}

// Escape special regex characters in user input
function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Build a regex pattern from all names
function buildPattern() {
  if (ghostmarkNames.length === 0) return null;
  const escaped = ghostmarkNames.map(escapeRegex);
  return new RegExp(`(${escaped.join('|')})`, 'gi');
}

// Check if an element should be skipped
function shouldSkipElement(node) {
  const parent = node.parentElement;
  if (!parent) return true;

  const tagName = parent.tagName.toLowerCase();
  // Skip script, style, textarea, input, and already highlighted elements
  if (['script', 'style', 'textarea', 'input', 'noscript', 'mark'].includes(tagName)) {
    return true;
  }

  // Skip elements that are part of GhostMark
  if (parent.classList.contains('ghostmark-highlight')) {
    return true;
  }

  return false;
}

// Highlight text nodes
function highlightTextNode(textNode, pattern) {
  if (shouldSkipElement(textNode)) return;

  const text = textNode.textContent;
  if (!pattern.test(text)) return;

  // Reset regex lastIndex
  pattern.lastIndex = 0;

  const fragment = document.createDocumentFragment();
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }

    // Add highlighted match
    const mark = document.createElement('mark');
    mark.className = 'ghostmark-highlight';
    mark.textContent = match[0];
    fragment.appendChild(mark);

    lastIndex = pattern.lastIndex;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
  }

  // Replace the text node with the fragment
  if (fragment.childNodes.length > 0) {
    textNode.parentNode.replaceChild(fragment, textNode);
  }
}

// Walk through all text nodes in an element
function processElement(element, pattern) {
  if (!pattern) return;

  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        if (shouldSkipElement(node)) return NodeFilter.FILTER_REJECT;
        if (node.textContent.trim().length === 0) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  const textNodes = [];
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  // Process in reverse to avoid issues with DOM modifications
  textNodes.reverse().forEach(node => highlightTextNode(node, pattern));
}

// Set up MutationObserver for dynamic content
function setupObserver(pattern) {
  if (observer) {
    observer.disconnect();
  }

  if (!pattern) return;

  observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          processElement(node, pattern);
        } else if (node.nodeType === Node.TEXT_NODE) {
          highlightTextNode(node, pattern);
        }
      });
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Remove existing highlights
function clearHighlights() {
  const highlights = document.querySelectorAll('.ghostmark-highlight');
  highlights.forEach(mark => {
    const parent = mark.parentNode;
    const text = document.createTextNode(mark.textContent);
    parent.replaceChild(text, mark);
    parent.normalize();
  });
}

// Main initialization
async function init() {
  await loadNames();
  const pattern = buildPattern();

  if (pattern) {
    processElement(document.body, pattern);
    setupObserver(pattern);
  }
}

// Listen for updates from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GHOSTMARK_UPDATE') {
    clearHighlights();
    ghostmarkNames = message.names;
    const pattern = buildPattern();

    if (pattern) {
      processElement(document.body, pattern);
      setupObserver(pattern);
    } else if (observer) {
      observer.disconnect();
      observer = null;
    }

    sendResponse({ success: true });
  }
  return true;
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
