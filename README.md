# Form Parameter Extractor

A browser extension for Chrome and Firefox that extracts form parameters from web pages and generates various penetration testing commands.

## Features

- **Form Detection**: Automatically detects and extracts all forms on the current web page
- **Parameter Parsing**: Extracts input fields, their names, types, and values
- **Command Generation**: Generates various penetration testing commands including:
  - Hydra (HTTP form brute force)
  - cURL (HTTP requests)
  - Burp Suite (payload configuration)
  - SQLMap (SQL injection testing)
  - FFUF (web fuzzing)
- **Web Spidering Tools**: Generate commands for website crawling and directory discovery
- **Dictionary Selection**: Choose custom wordlists for brute force attacks
- **Clipboard Integration**: Copy generated commands directly to clipboard
- **Cross-Browser Support**: Works on both Chrome and Firefox

## Installation

### Chrome
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked" and select the extension directory
4. The extension should now appear in your extensions list

### Firefox
1. Copy `manifest_firefox.json` to `manifest.json`
2. Open Firefox and navigate to `about:debugging`
3. Click "This Firefox" and then "Load Temporary Add-on"
4. Select any file in the extension directory
5. The extension should now appear in your add-ons list

## Usage

1. Navigate to a web page with forms (e.g., login pages, search forms)
2. Click the extension icon in your browser toolbar
3. Click "Extract Forms" to scan the current page
4. Select a form from the list
5. Choose a command template (Hydra, cURL, etc.)
6. **Configure dictionaries**: Select custom wordlists for brute force attacks
7. **Generate spidering commands**: Get tools for website crawling and discovery
8. Copy the generated command to your clipboard

## Example

For a login form like:
```html
<form action="/login.php" method="post">
    <input type="text" name="username">
    <input type="password" name="password">
    <button type="submit">Login</button>
</form>
```

The extension will generate commands like:
```bash
hydra -L usuarios.txt -P contraseñas.txt example.com http-post-form "/login.php:username=^USER^&password=^PASS^:Fallo" -t 4
```

## Spidering Examples

For website discovery and enumeration:
```bash
# Dirb - Directory brute forcing
dirb http://example.com /usr/share/dirb/wordlists/common.txt

# Gobuster - Fast directory enumeration
gobuster dir -u http://example.com -w /usr/share/wordlists/dirb/common.txt

# Dirsearch - Advanced web scanner
dirsearch -u http://example.com -w /usr/share/wordlists/dirbuster/directory-list-2.3-medium.txt

# Feroxbuster - Recursive content discovery
feroxbuster -u http://example.com -w /usr/share/seclists/Discovery/Web-Content/common.txt
```

## Command Templates

- **Hydra**: HTTP form brute force attacks with customizable dictionaries
- **cURL**: Direct HTTP requests for testing
- **Burp Suite**: Payload configuration for manual testing
- **SQLMap**: SQL injection vulnerability scanning
- **FFUF**: Web application fuzzing
- **Web Spidering Tools**:
  - **Dirb**: Directory and file brute forcing
  - **Gobuster**: Fast directory/file enumeration
  - **Dirsearch**: Advanced web path scanner
  - **Feroxbuster**: Fast content discovery tool

## Dictionary Configuration

The extension allows you to specify custom wordlists for different attack types:
- **Username lists**: Common usernames, custom user files
- **Password lists**: rockyou.txt, custom password dictionaries
- **Directory lists**: Common web directories, technology-specific paths
- **File extension lists**: Based on detected technologies

## Security Notice

This tool is intended for authorized penetration testing and security research only. Always ensure you have proper authorization before testing any systems.

## Development

The extension consists of:
- `manifest.json` - Chrome extension manifest (v3)
- `manifest_firefox.json` - Firefox extension manifest (v2)
- `content.js` - Content script for form extraction
- `popup.html/css/js` - Extension popup interface with dictionary selection
- `background.js` - Background script for clipboard and spidering tools

### New Features Implementation
- **Dictionary Management**: UI components for selecting custom wordlists
- **Spidering Tools**: Template generators for Dirb, Gobuster, Dirsearch, Feroxbuster
- **Enhanced Clipboard**: One-click copying for all generated commands
- **Tool Detection**: Automatic detection of available tools on target system

## Contributing

Feel free to submit issues and enhancement requests!
