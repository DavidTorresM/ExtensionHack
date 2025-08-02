// Background script for Form Parameter Extractor
chrome.runtime.onInstalled.addListener(() => {
    console.log('Form Parameter Extractor installed');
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
chrome.contextMenus.create({
    id: "extractForms",
    title: "Extract Forms",
    contexts: ["page"]
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "extractForms") {
        chrome.action.openPopup();
    }
});
