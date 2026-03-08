# AI Page Analyzer Pro Chrome Extension

A powerful Chrome extension that analyzes and summarizes web page content using AI with advanced features.

## Features

### Core Functionality
- Scrape the content of the current web page using multiple extraction methods
- Analyze and summarize page content with AI
- Support for multiple AI providers:
  - Google Gemini
  - OpenAI ChatGPT
  - Anthropic Claude
  - Azure OpenAI

### Advanced AI Controls
- Option to select different AI models
- Control temperature (randomness) of AI responses
- Adjust max token limit for responses
- Customize API endpoints

### User Interface
- Modern, responsive UI with tabs for organization
- Dark mode support
- Adjustable font sizes
- Mobile-friendly design

### Content Extraction
- Smart extraction (auto-detects main content)
- Full page extraction
- Visible area only extraction
- Main content extraction

### Prompt Management
- Pre-generated queries for quick analysis
- Save custom prompts for future use
- Token count estimation
- Character count display

### History and Export
- Save analysis history
- Browse and reload past analyses
- Export results in multiple formats:
  - Markdown
  - Plain text
  - HTML
  - PDF (coming soon)
- Share results directly

## Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" at the top right
4. Click "Load unpacked" and select the extension directory
5. The AI Page Analyzer Pro extension should now be installed and visible in your Chrome toolbar

## Setup

1. Click the extension icon in your Chrome toolbar
2. Go to the Settings tab
3. Select your preferred AI provider
4. Enter your API key for the selected provider
   - For Gemini: Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
   - For ChatGPT: Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - For Claude: Get your API key from [Anthropic Console](https://console.anthropic.com/)
   - For Azure OpenAI: Set up in your Azure portal
5. Select your preferred model
6. Customize other settings as needed
7. Click "Save Settings"

## Usage

### Basic Analysis
1. Navigate to any web page you want to analyze
2. Click the extension icon in your Chrome toolbar
3. In the Analysis tab, click "Analyze Current Page" to extract and analyze the content
4. View the analysis results and use the "Copy Result" button to copy them to your clipboard

### Using Pre-generated Queries
- Click on any of the preset buttons to quickly analyze with common prompts:
  - Summarize
  - Key Points
  - Explain Simply
  - Main Argument
  - Fact Check
  - Translate
  - Data & Stats
  - Questions

### Custom Prompts
1. Enter your custom prompt in the text area
2. Use the advanced options to customize the AI parameters if needed
3. Click "Submit" to analyze the page with your custom prompt
4. Save your prompt for future use with the Save button

### Managing History
1. Go to the History tab to view past analyses
2. Click on any history item to load it
3. Use the Clear button to reset your history

## Advanced Features

### Content Extraction Methods
- **Smart (Auto-detect)**: Automatically tries to find the most relevant content
- **Main Content**: Looks for article, main sections, or content divs
- **Full Page**: Extracts all text from the page
- **Visible Area**: Only extracts content currently visible in the viewport

### Theme Customization
- Toggle dark mode with the moon/sun icon
- Set your theme to follow system preferences in Settings
- Adjust font size for better readability

### API Provider Settings
- Each provider has its own set of models
- Custom endpoint options for advanced users
- Adjustable parameters like temperature and max tokens

## API Requirements

### Gemini API
- Free tier available
- Requires Google Cloud account
- Default endpoint: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=YOUR_API_KEY`

### ChatGPT API
- Requires OpenAI account with billing setup
- Default endpoint: `https://api.openai.com/v1/chat/completions`

### Claude API
- Requires Anthropic account with API access
- Default endpoint: `https://api.anthropic.com/v1/messages`

### Azure OpenAI API
- Requires Azure account with OpenAI resource
- Custom endpoint required

## Privacy Notice

This extension processes web page content through third-party AI services. Please ensure you're comfortable with the privacy policies of these services before using this extension.

## License

MIT
