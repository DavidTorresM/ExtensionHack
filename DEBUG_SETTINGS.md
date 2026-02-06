# Debug Settings Issues

## Common Issues and Solutions

### 1. Storage Permission
Make sure both manifests have the storage permission:
```json
"permissions": [
    "activeTab",
    "clipboardWrite", 
    "storage"
]
```

### 2. Check Console Errors
1. Open the extension popup
2. Right-click in the popup → "Inspect" 
3. Check for errors in the Console tab

### 3. Check Options Page Errors
1. Go to chrome://extensions/
2. Find the extension → Click "Details"
3. Click "Extension options"
4. Right-click → "Inspect" → Check Console

### 4. Test Storage Manually
In the popup console, try:
```javascript
chrome.storage.sync.set({test: 'hello'}, () => {
    console.log('Set test value');
    chrome.storage.sync.get('test', (result) => {
        console.log('Got test value:', result);
    });
});
```

### 5. Common Fixes

#### Firefox Compatibility
For Firefox, make sure you're using the correct manifest:
```bash
cp manifest_firefox.json manifest.json
```

#### Clear Storage
To reset all settings:
```javascript
chrome.storage.sync.clear(() => {
    console.log('Storage cleared');
});
```

### 6. Debugging Steps

1. **Check if storage works:**
   - Open popup → F12 → Console
   - Type: `chrome.storage`
   - Should show storage API

2. **Check if options page loads:**
   - Click Settings button
   - Should open options page without errors

3. **Test saving:**
   - Change a setting → Save
   - Check console for errors
   - Refresh and see if setting persists

4. **Reload extension:**
   - Go to chrome://extensions/
   - Click reload button for the extension
   - Try settings again

### 7. Manual Fix
If settings still don't work, you can set them manually:
```javascript
// In popup console:
chrome.storage.sync.set({
    defaultUsernameDict: 'usuarios.txt',
    defaultPasswordDict: 'contraseñas.txt',
    defaultDirectoryDict: '/usr/share/wordlists/dirb/common.txt',
    hydraThreads: 4,
    hydraFailString: 'Fallo',
    autoExtract: true
});
```
