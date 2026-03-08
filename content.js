// This content script will be injected into all web pages

console.log('AI Page Analyzer content script loaded');

// Listen for messages from the popup
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === "getPageContent") {
    // Get the page content based on requested extraction level
    const content = getPageContent(request.extractionLevel || 'auto');
    sendResponse({content: content});
  }
  return true; // Keep the message channel open for async response
});

// Function to extract page content with different extraction methods
function getPageContent(extractionLevel) {
  const url = window.location.href;
  const title = document.title;
  let content = '';
  
  switch (extractionLevel) {
    case 'full':
      // Get full page text
      content = document.body.innerText;
      break;
      
    case 'visible':
      // Get only visible content in the viewport
      const visibleElements = Array.from(document.body.querySelectorAll('*'))
        .filter(el => {
          const rect = el.getBoundingClientRect();
          const style = window.getComputedStyle(el);
          return rect.top < window.innerHeight && 
                 rect.bottom > 0 && 
                 rect.left < window.innerWidth && 
                 rect.right > 0 &&
                 style.display !== 'none' && 
                 style.visibility !== 'hidden' &&
                 el.innerText.trim();
        })
        .map(el => el.innerText.trim())
        .join('\n\n');
      content = visibleElements;
      break;
      
    case 'main':
      // Try to extract main content
      const article = document.querySelector('article');
      if (article) {
        content = article.innerText;
        break;
      }
      
      const main = document.querySelector('main');
      if (main) {
        content = main.innerText;
        break;
      }
      
      // Try to find content element
      const contentElement = document.querySelector('[role="main"], .content, #content, .article, .post, .entry');
      if (contentElement) {
        content = contentElement.innerText;
        break;
      }
      
      // If all else fails, do a smart extraction (same as auto)
      // falls through to auto
      
    case 'auto':
    default:
      // Try smart extraction methods
      // First, get metadata if available
      let metaDescription = '';
      const metaDescElement = document.querySelector('meta[name="description"]');
      if (metaDescElement) {
        metaDescription = metaDescElement.getAttribute('content');
      }
      
      // Get headings
      const headings = Array.from(document.querySelectorAll('h1, h2, h3'))
        .map(h => h.innerText.trim())
        .join('\n');
      
      // Get paragraphs, lists, tables, and other content elements
      const contentElements = Array.from(
        document.querySelectorAll('p, li, td, th, blockquote, pre, code')
      )
        .filter(el => {
          // Filter out elements with no text content or those that are hidden
          const style = window.getComputedStyle(el);
          return el.innerText.trim() && 
                 style.display !== 'none' && 
                 style.visibility !== 'hidden';
        })
        .map(el => el.innerText.trim())
        .join('\n\n');
      
      // Combine all content
      content = [title, metaDescription, headings, contentElements]
        .filter(Boolean)
        .join('\n\n');
      break;
  }
  
  // Truncate if extremely long
  if (content.length > 100000) {
    content = content.substring(0, 100000) + '... [content truncated due to length]';
  }
  
  return {
    content: content,
    url: url,
    title: title
  };
}
