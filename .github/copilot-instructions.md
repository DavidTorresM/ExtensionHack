<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Form Parameter Extractor Extension

This is a cross-browser extension project for Chrome and Firefox that extracts form parameters from web pages and generates penetration testing commands.

## Project Structure
- `manifest.json` - Chrome extension manifest (v3)
- `manifest_firefox.json` - Firefox extension manifest (v2)
- `content.js` - Content script for form extraction from web pages
- `popup.html/css/js` - Extension popup interface
- `background.js` - Background script for clipboard and context menu operations

## Key Features
- Extract form parameters from any web page
- Generate penetration testing commands (Hydra, cURL, Burp Suite, SQLMap, FFUF)
- Cross-browser compatibility (Chrome & Firefox)
- Clipboard integration for easy command copying

## Development Guidelines
- Follow Chrome Extension Manifest v3 standards for Chrome compatibility
- Maintain Firefox Manifest v2 compatibility in separate manifest file
- Ensure content scripts work across all websites with proper permissions
- Use vanilla JavaScript for better performance and compatibility
- Focus on security testing tools and command generation templates

## Command Templates
The extension generates commands for common penetration testing tools:
- Hydra: HTTP form brute force attacks
- cURL: HTTP request generation
- Burp Suite: Payload configuration guidance
- SQLMap: SQL injection testing commands
- FFUF: Web application fuzzing commands
