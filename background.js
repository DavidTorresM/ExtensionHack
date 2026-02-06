// Background script for Form Parameter Extractor
chrome.runtime.onInstalled.addListener(() => {
    console.log('Form Parameter Extractor installed');
    
    // Initialize default settings
    const defaultSettings = {
        defaultUsernameDict: 'usuarios.txt',
        defaultPasswordDict: 'contraseñas.txt',
        defaultDirectoryDict: '/usr/share/wordlists/dirb/common.txt',
        hydraThreads: 4,
        hydraFailString: 'Fallo',
        hydraVerbose: false,
        spiderExtensions: 'php,html,txt,js,css',
        spiderThreads: 10,
        outputFiles: true,
        autoExtract: true,
        showNotifications: true,
        darkMode: false
    };
    
    // Set default settings if not already set
    chrome.storage.sync.get(null, (items) => {
        if (Object.keys(items).length === 0) {
            chrome.storage.sync.set(defaultSettings);
        }
    });
});

// Handle clipboard operations
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'copyToClipboard') {
        navigator.clipboard.writeText(request.text).then(() => {
            sendResponse({success: true});
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            sendResponse({success: false, error: err.message});
        });
        return true; // Will respond asynchronously
    }
});

// Context menu for quick access (optional)
try {
    chrome.contextMenus.create({
        id: "extractForms",
        title: "Extract Forms",
        contexts: ["page"]
    });
} catch (e) {
    // Context menu might already exist
    console.log('Context menu already exists');
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "extractForms") {
        chrome.action.openPopup();
    }
});
