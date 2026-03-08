document.addEventListener('DOMContentLoaded', function() {
  // Element references
  const apiTypeSelect = document.getElementById('apiType');
  const apiKeyInput = document.getElementById('apiKey');
  const modelSelect = document.getElementById('modelSelect');
  const customEndpointInput = document.getElementById('customEndpoint');
  const saveSettingsBtn = document.getElementById('saveSettings');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const customPromptInput = document.getElementById('customPrompt');
  const submitPromptBtn = document.getElementById('submitPrompt');
  const presetBtns = document.querySelectorAll('.preset-btn');
  const resultContent = document.getElementById('resultContent');
  const loadingIndicator = document.getElementById('loadingIndicator');
  const copyResultBtn = document.getElementById('copyResult');
  const saveToHistoryBtn = document.getElementById('saveToHistory');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  const themeToggleBtn = document.getElementById('themeToggle');
  const themeSelect = document.getElementById('themeSelect');
  const fontSizeSelect = document.getElementById('fontSizeSelect');
  const toggleApiKeyBtn = document.getElementById('toggleApiKey');
  const temperatureSlider = document.getElementById('temperature');
  const temperatureValueDisplay = document.getElementById('temperatureValue');
  const maxTokensInput = document.getElementById('maxTokens');
  const extractionLevelSelect = document.getElementById('extractionLevel');
  const defaultExtractionSelect = document.getElementById('defaultExtraction');
  const maxHistoryItemsInput = document.getElementById('maxHistoryItems');
  const exportFormatSelect = document.getElementById('exportFormat');
  const historyList = document.getElementById('historyList');
  const clearHistoryBtn = document.getElementById('clearHistory');
  const advancedOptionsToggle = document.getElementById('advancedOptionsToggle');
  const advancedOptionsPanel = document.getElementById('advancedOptionsPanel');
  const tokenCountDisplay = document.getElementById('tokenCount');
  const charCountDisplay = document.getElementById('charCount');
  const clearPromptBtn = document.getElementById('clearPrompt');
  const savePromptBtn = document.getElementById('savePrompt');
  const exportResultBtn = document.getElementById('exportResult');
  const shareResultBtn = document.getElementById('shareResult');

  // State variables
  let currentTabId = 'analysis';
  let pageContent = '';
  let currentUrl = '';
  let currentPageTitle = '';
  let analysisHistory = [];
  let savedPrompts = [];
  let isDarkMode = false;
  
  // Initialize the extension
  initializeExtension();
  
  // Set up event listeners
  setupEventListeners();
  
  // Functions
  function initializeExtension() {
    loadSettings();
    loadTheme();
    loadHistory();
    loadSavedPrompts();
    updateTokenCount();
    
    // Get the current tab info
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs[0]) {
        currentUrl = tabs[0].url;
        currentPageTitle = tabs[0].title;
      }
    });
  }
  
  function setupEventListeners() {
    // Settings
    saveSettingsBtn.addEventListener('click', saveSettings);
    apiTypeSelect.addEventListener('change', updateModelOptions);
    toggleApiKeyBtn.addEventListener('click', toggleApiKeyVisibility);
    
    // Theme and Display
    themeToggleBtn.addEventListener('click', toggleDarkMode);
    themeSelect.addEventListener('change', updateThemeFromSelect);
    fontSizeSelect.addEventListener('change', updateFontSize);
    
    // Tabs
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        switchTab(btn.getAttribute('data-tab'));
      });
    });
    
    // Analysis
    analyzeBtn.addEventListener('click', analyzeCurrentPage);
    submitPromptBtn.addEventListener('click', submitCustomPrompt);
    copyResultBtn.addEventListener('click', copyResultToClipboard);
    saveToHistoryBtn.addEventListener('click', manualSaveToHistory);
    
    // Advanced options
    advancedOptionsToggle.addEventListener('click', toggleAdvancedOptions);
    temperatureSlider.addEventListener('input', updateTemperatureDisplay);
    
    // Prompt management
    customPromptInput.addEventListener('input', updateTokenCount);
    clearPromptBtn.addEventListener('click', clearPrompt);
    savePromptBtn.addEventListener('click', saveCurrenPromptAsPreset);
    
    // Export/Share
    exportResultBtn.addEventListener('click', exportResults);
    shareResultBtn.addEventListener('click', shareResults);
    
    // History
    clearHistoryBtn.addEventListener('click', clearHistory);
    
    // Preset buttons
    presetBtns.forEach(btn => {
      btn.addEventListener('click', function() {
        const prompt = this.getAttribute('data-prompt');
        customPromptInput.value = prompt;
        updateTokenCount();
        submitCustomPrompt();
      });
    });
  }
  
  // Tab Management
  function switchTab(tabId) {
    if (currentTabId === tabId) return; // Don't switch if it's already active
    
    const previousTabId = currentTabId;
    currentTabId = tabId;
    
    // Update tab buttons with smooth transition
    tabBtns.forEach(btn => {
      const isActive = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('active', isActive);
      
      if (isActive) {
        // Add subtle animation for the active tab button
        btn.classList.add('pulse-animation');
        setTimeout(() => {
          btn.classList.remove('pulse-animation');
        }, 300);
      }
    });
    
    // Get previous and current tab content elements
    const previousContent = document.getElementById(`${previousTabId}-tab`);
    const newContent = document.getElementById(`${tabId}-tab`);
    
    // Animate tab transition
    if (previousContent && newContent) {
      // Fade out the previous content
      previousContent.style.opacity = '0';
      previousContent.style.transform = 'translateY(10px)';
      
      // After a short delay, hide previous and show new content
      setTimeout(() => {
        previousContent.classList.add('hidden');
        
        // Reset and prepare new content for animation
        newContent.classList.remove('hidden');
        newContent.style.opacity = '0';
        newContent.style.transform = 'translateY(-10px)';
        
        // Trigger animation for new content
        setTimeout(() => {
          newContent.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          newContent.style.opacity = '1';
          newContent.style.transform = 'translateY(0)';
        }, 10);
      }, 200);
    } else {
      // Fallback if elements not found
      tabContents.forEach(content => {
        content.classList.toggle('hidden', content.id !== `${tabId}-tab`);
      });
    }
    
    // Special tab actions
    if (tabId === 'history') {
      renderHistory();
    }
  }
  
  // Theme Management
  function loadTheme() {
    chrome.storage.sync.get(['theme', 'fontSize'], function(data) {
      // Set theme
      if (data.theme) {
        if (data.theme === 'dark' || (data.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
          enableDarkMode();
        } else {
          disableDarkMode();
        }
        themeSelect.value = data.theme || 'system';
      }
      
      // Set font size
      if (data.fontSize) {
        document.body.setAttribute('data-font-size', data.fontSize);
        fontSizeSelect.value = data.fontSize;
      }
    });
  }
  
  function toggleDarkMode() {
    if (document.body.classList.contains('dark-mode')) {
      disableDarkMode();
      themeSelect.value = 'light';
      chrome.storage.sync.set({theme: 'light'});
    } else {
      enableDarkMode();
      themeSelect.value = 'dark';
      chrome.storage.sync.set({theme: 'dark'});
    }
  }
  
  function enableDarkMode() {
    document.body.classList.add('dark-mode');
    themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
    isDarkMode = true;
  }
  
  function disableDarkMode() {
    document.body.classList.remove('dark-mode');
    themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
    isDarkMode = false;
  }
  
  function updateThemeFromSelect() {
    const theme = themeSelect.value;
    chrome.storage.sync.set({theme: theme});
    
    if (theme === 'dark') {
      enableDarkMode();
    } else if (theme === 'light') {
      disableDarkMode();
    } else if (theme === 'system') {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        enableDarkMode();
      } else {
        disableDarkMode();
      }
    }
  }
  
  function updateFontSize() {
    const fontSize = fontSizeSelect.value;
    document.body.setAttribute('data-font-size', fontSize);
    chrome.storage.sync.set({fontSize: fontSize});
  }

  // Settings Management
  function loadSettings() {
    chrome.storage.sync.get([
      'apiType', 
      'apiKey', 
      'model', 
      'customEndpoint',
      'defaultExtraction',
      'temperature',
      'maxTokens',
      'maxHistoryItems'
    ], function(data) {
      if (data.apiType) apiTypeSelect.value = data.apiType;
      if (data.apiKey) apiKeyInput.value = data.apiKey;
      if (data.model) modelSelect.value = data.model;
      if (data.customEndpoint) customEndpointInput.value = data.customEndpoint;
      if (data.defaultExtraction) {
        defaultExtractionSelect.value = data.defaultExtraction;
        extractionLevelSelect.value = data.defaultExtraction;
      }
      if (data.temperature) {
        temperatureSlider.value = data.temperature;
        temperatureValueDisplay.textContent = data.temperature;
      }
      if (data.maxTokens) maxTokensInput.value = data.maxTokens;
      if (data.maxHistoryItems) maxHistoryItemsInput.value = data.maxHistoryItems;
      
      updateModelOptions();
    });
  }

  function saveSettings() {
    const settings = {
      apiType: apiTypeSelect.value,
      apiKey: apiKeyInput.value,
      model: modelSelect.value,
      customEndpoint: customEndpointInput.value,
      defaultExtraction: defaultExtractionSelect.value,
      temperature: temperatureSlider.value,
      maxTokens: maxTokensInput.value,
      maxHistoryItems: maxHistoryItemsInput.value
    };

    chrome.storage.sync.set(settings, function() {
      showMessage('Settings saved successfully!', 'success');
    });
  }

  function updateModelOptions() {
    const apiType = apiTypeSelect.value;
    
    // Clear existing options
    modelSelect.innerHTML = '';
    
    if (apiType === 'gemini') {
      addOption(modelSelect, 'gemini-2.0-flash', 'Gemini 2.0 Flash');
      addOption(modelSelect, 'gemini-2.0-pro', 'Gemini 2.0 Pro');
      addOption(modelSelect, 'gemini-1.5-pro', 'Gemini 1.5 Pro');
      
      // Show/hide custom endpoint with appropriate default
      customEndpointInput.value = 'https://generativelanguage.googleapis.com/v1beta/models/MODEL_ID:generateContent?key=API_KEY';
    } else if (apiType === 'chatgpt') {
      addOption(modelSelect, 'gpt-3.5-turbo', 'GPT-3.5 Turbo');
      addOption(modelSelect, 'gpt-4', 'GPT-4');
      addOption(modelSelect, 'gpt-4-turbo', 'GPT-4 Turbo');
      
      // Set default endpoint
      customEndpointInput.value = 'https://api.openai.com/v1/chat/completions';
    } else if (apiType === 'claude') {
      addOption(modelSelect, 'claude-3-opus', 'Claude 3 Opus');
      addOption(modelSelect, 'claude-3-sonnet', 'Claude 3 Sonnet');
      addOption(modelSelect, 'claude-3-haiku', 'Claude 3 Haiku');
      
      // Set default endpoint
      customEndpointInput.value = 'https://api.anthropic.com/v1/messages';
    } else if (apiType === 'azure') {
      addOption(modelSelect, 'azure-gpt-35', 'Azure GPT-3.5');
      addOption(modelSelect, 'azure-gpt-4', 'Azure GPT-4');
      
      // Set default endpoint but require customization
      customEndpointInput.value = 'https://{resource-name}.openai.azure.com/openai/deployments/{deployment-name}/chat/completions?api-version=2023-07-01-preview';
    }
  }

  function toggleApiKeyVisibility() {
    if (apiKeyInput.type === 'password') {
      apiKeyInput.type = 'text';
      toggleApiKeyBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
      apiKeyInput.type = 'password';
      toggleApiKeyBtn.innerHTML = '<i class="fas fa-eye"></i>';
    }
  }

  // Page Analysis Functions
  function analyzeCurrentPage() {
    showLoading(true);
    resultContent.textContent = '';

    // Execute content script to get page content
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      chrome.scripting.executeScript({
        target: {tabId: tabs[0].id},
        function: getPageContent,
        args: [extractionLevelSelect.value]
      }, function(results) {
        if (chrome.runtime.lastError) {
          showLoading(false);
          showMessage('Error accessing page content: ' + chrome.runtime.lastError.message, 'error');
          return;
        }

        pageContent = results[0].result.content;
        currentUrl = results[0].result.url;
        currentPageTitle = results[0].result.title;
        
        customPromptInput.value = 'Summarize this page content';
        updateTokenCount();
        processWithAI(pageContent, 'Summarize this page content');
      });
    });
  }

  function submitCustomPrompt() {
    const prompt = customPromptInput.value.trim();
    if (!prompt) {
      showMessage('Please enter a prompt', 'error');
      return;
    }

    showLoading(true);
    resultContent.textContent = '';

    if (pageContent) {
      // If we already have page content, use it
      processWithAI(pageContent, prompt);
    } else {
      // Otherwise get it fresh
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          function: getPageContent,
          args: [extractionLevelSelect.value]
        }, function(results) {
          if (chrome.runtime.lastError) {
            showLoading(false);
            showMessage('Error accessing page content: ' + chrome.runtime.lastError.message, 'error');
            return;
          }

          pageContent = results[0].result.content;
          currentUrl = results[0].result.url;
          currentPageTitle = results[0].result.title;
          
          processWithAI(pageContent, prompt);
        });
      });
    }
  }

  // AI Processing Functions
  function processWithAI(pageContent, prompt) {
    chrome.storage.sync.get([
      'apiType', 
      'apiKey', 
      'model', 
      'customEndpoint', 
      'temperature', 
      'maxTokens'
    ], function(data) {
      const apiType = data.apiType || 'gemini';
      const apiKey = data.apiKey;
      const model = data.model || (apiType === 'gemini' ? 'gemini-2.0-flash' : 'gpt-3.5-turbo');
      const temperature = parseFloat(data.temperature || temperatureSlider.value || 0.7);
      const maxTokens = parseInt(data.maxTokens || maxTokensInput.value || 1024);

      if (!apiKey) {
        showLoading(false);
        showMessage('Please enter an API key in the settings', 'error');
        switchTab('settings');
        return;
      }

      switch (apiType) {
        case 'gemini':
          processWithGemini(pageContent, prompt, apiKey, model, temperature, maxTokens, data.customEndpoint);
          break;
        case 'chatgpt':
          processWithChatGPT(pageContent, prompt, apiKey, model, temperature, maxTokens, data.customEndpoint);
          break;
        case 'claude':
          processWithClaude(pageContent, prompt, apiKey, model, temperature, maxTokens, data.customEndpoint);
          break;
        case 'azure':
          processWithAzure(pageContent, prompt, apiKey, model, temperature, maxTokens, data.customEndpoint);
          break;
        default:
          processWithGemini(pageContent, prompt, apiKey, model, temperature, maxTokens, data.customEndpoint);
      }
    });
  }

  // Process with Gemini API
  function processWithGemini(pageContent, prompt, apiKey, model, temperature, maxTokens, customEndpoint) {
    let url = customEndpoint;
    
    if (!url || url.includes('MODEL_ID')) {
      url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    } else {
      // Replace placeholders in custom endpoint
      url = url.replace('MODEL_ID', model).replace('API_KEY', apiKey);
    }
    
    const requestData = {
      contents: [
        {
          parts: [
            {
              text: `${prompt}\n\nPage content:\n${pageContent}`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: temperature,
        maxOutputTokens: maxTokens
      }
    };

    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData)
    })
    .then(response => response.json())
    .then(data => {
      showLoading(false);
      
      if (data.error) {
        showMessage(`API Error: ${data.error.message}`, 'error');
        return;
      }
      
      if (data.candidates && data.candidates.length > 0 && 
          data.candidates[0].content && data.candidates[0].content.parts) {
        const result = data.candidates[0].content.parts[0].text;
        resultContent.textContent = result;
        
        // Auto-save to history
        saveAnalysisToHistory(prompt, result);
      } else {
        showMessage('No valid response received from the API', 'error');
      }
    })
    .catch(error => {
      showLoading(false);
      showMessage(`Error: ${error.message}`, 'error');
    });
  }

  // Process with ChatGPT API
  function processWithChatGPT(pageContent, prompt, apiKey, model, temperature, maxTokens, customEndpoint) {
    const url = customEndpoint || 'https://api.openai.com/v1/chat/completions';
    
    const requestData = {
      model: model,
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that analyzes web page content."
        },
        {
          role: "user",
          content: `${prompt}\n\nPage content:\n${pageContent}`
        }
      ],
      temperature: temperature,
      max_tokens: maxTokens
    };

    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(requestData)
    })
    .then(response => response.json())
    .then(data => {
      showLoading(false);
      
      if (data.error) {
        showMessage(`API Error: ${data.error.message}`, 'error');
        return;
      }
      
      if (data.choices && data.choices.length > 0 && data.choices[0].message) {
        const result = data.choices[0].message.content;
        resultContent.textContent = result;
        
        // Auto-save to history
        saveAnalysisToHistory(prompt, result);
      } else {
        showMessage('No valid response received from the API', 'error');
      }
    })
    .catch(error => {
      showLoading(false);
      showMessage(`Error: ${error.message}`, 'error');
    });
  }

  // Process with Claude API
  function processWithClaude(pageContent, prompt, apiKey, model, temperature, maxTokens, customEndpoint) {
    const url = customEndpoint || 'https://api.anthropic.com/v1/messages';
    
    const requestData = {
      model: model,
      messages: [
        {
          role: "user",
          content: `${prompt}\n\nPage content:\n${pageContent}`
        }
      ],
      max_tokens: maxTokens,
      temperature: temperature
    };

    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(requestData)
    })
    .then(response => response.json())
    .then(data => {
      showLoading(false);
      
      if (data.error) {
        showMessage(`API Error: ${data.error.type}`, 'error');
        return;
      }
      
      if (data.content && data.content.length > 0) {
        const result = data.content[0].text;
        resultContent.textContent = result;
        
        // Auto-save to history
        saveAnalysisToHistory(prompt, result);
      } else {
        showMessage('No valid response received from the API', 'error');
      }
    })
    .catch(error => {
      showLoading(false);
      showMessage(`Error: ${error.message}`, 'error');
    });
  }

  // Process with Azure OpenAI API
  function processWithAzure(pageContent, prompt, apiKey, model, temperature, maxTokens, customEndpoint) {
    if (!customEndpoint || customEndpoint.includes('{resource-name}')) {
      showMessage('Please provide a valid Azure OpenAI endpoint in settings', 'error');
      switchTab('settings');
      return;
    }
    
    const requestData = {
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that analyzes web page content."
        },
        {
          role: "user",
          content: `${prompt}\n\nPage content:\n${pageContent}`
        }
      ],
      temperature: temperature,
      max_tokens: maxTokens
    };

    fetch(customEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': apiKey
      },
      body: JSON.stringify(requestData)
    })
    .then(response => response.json())
    .then(data => {
      showLoading(false);
      
      if (data.error) {
        showMessage(`API Error: ${data.error.message}`, 'error');
        return;
      }
      
      if (data.choices && data.choices.length > 0 && data.choices[0].message) {
        const result = data.choices[0].message.content;
        resultContent.textContent = result;
        
        // Auto-save to history
        saveAnalysisToHistory(prompt, result);
      } else {
        showMessage('No valid response received from the API', 'error');
      }
    })
    .catch(error => {
      showLoading(false);
      showMessage(`Error: ${error.message}`, 'error');
    });
  }

  // History Management
  function loadHistory() {
    chrome.storage.local.get(['analysisHistory'], function(data) {
      if (data.analysisHistory) {
        analysisHistory = data.analysisHistory;
      }
    });
  }

  function saveAnalysisToHistory(prompt, result) {
    const historyItem = {
      id: Date.now(),
      date: new Date().toISOString(),
      url: currentUrl,
      title: currentPageTitle || currentUrl,
      prompt: prompt,
      result: result
    };
    
    analysisHistory.unshift(historyItem);
    
    // Limit history size
    chrome.storage.sync.get(['maxHistoryItems'], function(data) {
      const maxItems = parseInt(data.maxHistoryItems || 20);
      if (analysisHistory.length > maxItems) {
        analysisHistory = analysisHistory.slice(0, maxItems);
      }
      
      chrome.storage.local.set({analysisHistory: analysisHistory});
    });
  }

  function manualSaveToHistory() {
    const result = resultContent.textContent;
    const prompt = customPromptInput.value;
    
    if (!result) {
      showMessage('No result to save', 'error');
      return;
    }
    
    saveAnalysisToHistory(prompt, result);
    showMessage('Saved to history', 'success');
  }

  function renderHistory() {
    if (!historyList) return;
    
    if (analysisHistory.length === 0) {
      historyList.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-history empty-icon"></i>
          <p>Your analysis history will appear here</p>
        </div>
      `;
      return;
    }
    
    historyList.innerHTML = '';
    
    analysisHistory.forEach(item => {
      const date = new Date(item.date);
      const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
      
      const historyItemEl = document.createElement('div');
      historyItemEl.className = 'history-item';
      historyItemEl.dataset.id = item.id;
      
      historyItemEl.innerHTML = `
        <div class="history-item-header">
          <div class="history-item-title">${item.title.substring(0, 40)}${item.title.length > 40 ? '...' : ''}</div>
          <div class="history-item-date">${formattedDate}</div>
        </div>
        <div class="history-item-preview">${item.prompt}</div>
      `;
      
      historyItemEl.addEventListener('click', function() {
        loadHistoryItem(item);
      });
      
      historyList.appendChild(historyItemEl);
    });
  }

  function loadHistoryItem(item) {
    customPromptInput.value = item.prompt;
    resultContent.textContent = item.result;
    updateTokenCount();
    switchTab('analysis');
  }

  function clearHistory() {
    if (confirm('Are you sure you want to clear all history?')) {
      analysisHistory = [];
      chrome.storage.local.set({analysisHistory: []});
      renderHistory();
      showMessage('History cleared', 'success');
    }
  }

  // Saved Prompts Management
  function loadSavedPrompts() {
    chrome.storage.sync.get(['savedPrompts'], function(data) {
      if (data.savedPrompts) {
        savedPrompts = data.savedPrompts;
      }
    });
  }

  function updateTokenCount() {
    const text = customPromptInput.value;
    const chars = text.length;
    const tokens = Math.round(chars / 4); // Very rough approximation
    
    // Update displays with animation if the count changes
    const previousChars = charCountDisplay.getAttribute('data-count') || '0';
    const previousTokens = tokenCountDisplay.getAttribute('data-count') || '0';
    
    if (previousChars !== chars.toString()) {
      charCountDisplay.classList.add('pulse');
      setTimeout(() => charCountDisplay.classList.remove('pulse'), 500);
      charCountDisplay.setAttribute('data-count', chars);
    }
    
    if (previousTokens !== tokens.toString()) {
      tokenCountDisplay.classList.add('pulse');
      setTimeout(() => tokenCountDisplay.classList.remove('pulse'), 500);
      tokenCountDisplay.setAttribute('data-count', tokens);
    }
    
    // Update visual displays
    charCountDisplay.innerHTML = `<i class="fas fa-text-width"></i> ${chars}`;
    tokenCountDisplay.innerHTML = `<i class="fas fa-calculator"></i> ~${tokens}`;
    
    // Add visual feedback for token limit warning
    if (tokens > 2000) {
      tokenCountDisplay.style.color = 'var(--error)';
    } else if (tokens > 1500) {
      tokenCountDisplay.style.color = 'var(--accent)';
    } else {
      tokenCountDisplay.style.color = '';
    }
  }

  // Export and Share Functions
  function exportResults() {
    if (promptLabel) {
      savedPrompts.push({
        label: promptLabel,
        prompt: prompt
      });
      
      chrome.storage.sync.set({savedPrompts: savedPrompts});
      showMessage('Prompt saved', 'success');
    }
  }

  // UI Helper Functions
  function toggleAdvancedOptions() {
    const isHidden = advancedOptionsPanel.classList.contains('hidden');
    advancedOptionsPanel.classList.toggle('hidden', !isHidden);
    advancedOptionsToggle.innerHTML = isHidden ? 
      '<i class="fas fa-chevron-up"></i> Hide Advanced Options' : 
      '<i class="fas fa-sliders-h"></i> Advanced Options';
  }

  function updateTemperatureDisplay() {
    temperatureValueDisplay.textContent = temperatureSlider.value;
  }

  function clearPrompt() {
    customPromptInput.value = '';
    updateTokenCount();
  }

  function updateTokenCount() {
    const text = customPromptInput.value;
    const chars = text.length;
    const tokens = Math.round(chars / 4); // Very rough approximation
    
    charCountDisplay.innerHTML = `<i class="fas fa-text-width"></i> ${chars}`;
    tokenCountDisplay.innerHTML = `<i class="fas fa-calculator"></i> ~${tokens}`;
  }

  // Export and Share Functions
  function exportResults() {
    const result = resultContent.textContent;
    if (!result) {
      showMessage('No result to export', 'error');
      return;
    }
    
    const format = exportFormatSelect.value;
    let content = '';
    let mimeType = '';
    let extension = '';
    
    switch (format) {
      case 'markdown':
        content = `# Analysis of ${currentPageTitle}\n\n${result}\n\n---\nGenerated from: ${currentUrl}`;
        mimeType = 'text/markdown';
        extension = 'md';
        break;
      case 'text':
        content = `Analysis of ${currentPageTitle}\n\n${result}\n\n---\nGenerated from: ${currentUrl}`;
        mimeType = 'text/plain';
        extension = 'txt';
        break;
      case 'html':
        content = `<!DOCTYPE html>
<html>
<head>
  <title>Analysis of ${currentPageTitle}</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
    h1 { color: #1a73e8; }
    .content { white-space: pre-wrap; }
    .footer { margin-top: 40px; color: #666; font-size: 0.8em; border-top: 1px solid #eee; padding-top: 10px; }
  </style>
</head>
<body>
  <h1>Analysis of ${currentPageTitle}</h1>
  // Copy results to clipboard
  function copyResultToClipboard() {
    const text = resultContent.textContent;
    if (!text) {
      showMessage('No result to copy', 'error');
      return;
    }

    // Visual feedback - flash the result content
    resultContent.classList.add('pulse');
    setTimeout(() => resultContent.classList.remove('pulse'), 500);
    
    // Change button text temporarily
    const originalButtonText = copyResultBtn.innerHTML;
    copyResultBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Copying...';

    navigator.clipboard.writeText(text).then(function() {
      // Success feedback
      copyResultBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
      setTimeout(() => {
        copyResultBtn.innerHTML = originalButtonText;
      }, 2000);
      showMessage('Result copied to clipboard!', 'success');
    }, function() {
      // Error feedback
      copyResultBtn.innerHTML = '<i class="fas fa-times"></i> Failed';
      setTimeout(() => {
        copyResultBtn.innerHTML = originalButtonText;
      }, 2000);
      showMessage('Failed to copy text', 'error');
    });
  }title>Analysis of ${currentPageTitle}</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
    h1 { color: #1a73e8; }
    .content { white-space: pre-wrap; }
    .footer { margin-top: 40px; color: #666; font-size: 0.8em; border-top: 1px solid #eee; padding-top: 10px; }
  </style>
</head>
<body>
  <h1>Analysis of ${currentPageTitle}</h1>
  <div class="content">${result.replace(/\n/g, '<br>')}</div>
  <div class="footer">Generated from: <a href="${currentUrl}">${currentUrl}</a></div>
</body>
</html>`;
        mimeType = 'text/html';
        extension = 'html';
        showMessage('PDF export not available. Exporting as HTML instead.', 'info');
        break;
    }
    
    const blob = new Blob([content], {type: mimeType});
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis_${Date.now()}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function shareResults() {
    const result = resultContent.textContent;
    if (!result) {
      showMessage('No result to share', 'error');
      return;
    }
    
    if (navigator.share) {
      navigator.share({
        title: `AI Analysis of ${currentPageTitle}`,
        text: result,
        url: currentUrl
      })
      .then(() => showMessage('Shared successfully', 'success'))
      .catch(error => showMessage(`Error sharing: ${error}`, 'error'));
    } else {
      copyResultToClipboard();
      showMessage('Share not supported. Result copied to clipboard instead.', 'info');
    }
  }

  // Copy results to clipboard
  function copyResultToClipboard() {
    const text = resultContent.textContent;
    if (!text) {
      showMessage('No result to copy', 'error');
      return;
    }

    navigator.clipboard.writeText(text).then(function() {
      showMessage('Result copied to clipboard!', 'success');
    }, function() {
      showMessage('Failed to copy text', 'error');
    });
  }

  // Helper functions
  function showLoading(isLoading) {
    if (isLoading) {
      loadingIndicator.classList.remove('hidden');
      loadingIndicator.classList.add('fade-in');
    } else {
      loadingIndicator.classList.add('hidden');
      loadingIndicator.classList.remove('fade-in');
    }
  }

  function showMessage(message, type) {
    // Create toast instead of inline message
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    // Add appropriate styling based on message type
    if (type === 'error') {
      toast.classList.add('error');
    } else if (type === 'info') {
      toast.classList.add('info');
    } else {
      toast.classList.add('success');
    }
    
    // Add icon based on message type
    const icon = document.createElement('i');
    icon.className = type === 'error' ? 'fas fa-exclamation-circle' : 
                     type === 'info' ? 'fas fa-info-circle' : 'fas fa-check-circle';
    
    // Add message text
    const messageText = document.createElement('span');
    messageText.textContent = message;
    
    // Append icon and text to toast
    toast.appendChild(icon);
    toast.appendChild(messageText);
    
    // Add toast to body
    document.body.appendChild(toast);
    
    // Show toast with animation
    setTimeout(() => {
      toast.classList.add('show');
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.remove();
      }, 300); // Allow time for fade-out animation
    }, 3000);
  }

  function addOption(selectElement, value, text) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    selectElement.appendChild(option);
  }
});

// Function that will be injected into the page to get content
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
