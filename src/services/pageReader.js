const ignored = 'script,style,noscript,svg,video,canvas,dialog,[hidden],[aria-hidden="true"],.sr-only,.mobile-tools,.mobile-back,.auth-back,.auth-brand,.brand,.account-actions,.profile-toolbar,.page-reader-bar';

function isReadable(element) {
  return !element.closest(ignored) && element.getClientRects().length > 0
    && getComputedStyle(element).visibility === 'visible';
}

export function getReadablePageText(root = document.querySelector('main')) {
  if (!root) return '';
  const paragraphs = [];
  let block = null;
  let paragraph = '';
  const add = (text, container) => {
    const value = text.replace(/\s+/g, ' ').trim();
    if (!value) return;
    if (block !== container && paragraph) {
      paragraphs.push(paragraph);
      paragraph = '';
    }
    block = container;
    paragraph += (paragraph ? ' ' : '') + value;
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeType === Node.TEXT_NODE) {
      const parent = node.parentElement;
      if (!parent || parent.closest('input,textarea,select') || !isReadable(parent)) continue;
      add(node.textContent, parent.closest('h1,h2,h3,h4,h5,h6,p,li,label,button,a,legend,article,section,div') || root);
    } else if (node.matches('input,textarea,select') && isReadable(node)) {
      // Passwords stay private even when the user has toggled their visibility.
      if (node.matches('[type="password"],[type="hidden"],[type="file"],[type="checkbox"],[type="radio"],[type="submit"],[type="button"]')
        || /password|one-time-code/i.test(node.autocomplete || '') || /password|token|code/i.test(node.name || '')) continue;
      const value = node.tagName === 'SELECT' ? node.selectedOptions[0]?.textContent : node.value;
      if (value) add(value, node.closest('label,div') || root);
    }
  }
  if (paragraph) paragraphs.push(paragraph);
  return paragraphs.join('\n');
}

export function splitSpeechText(text, maxLength = 200) {
  const chunks = [];
  for (const paragraph of text.split(/\n+/)) {
    let remaining = paragraph.trim();
    while (remaining.length > maxLength) {
      const space = remaining.lastIndexOf(' ', maxLength);
      const end = space > 0 ? space : maxLength;
      chunks.push(remaining.slice(0, end));
      remaining = remaining.slice(end).trim();
    }
    if (remaining) chunks.push(remaining);
  }
  return chunks;
}
