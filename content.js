// Content script to extract form parameters from web pages
(function() {
    'use strict';

    // Store extracted forms data
    let extractedForms = [];

    /**
     * Extract form data from the current page
     */
    function extractFormData() {
        const forms = document.querySelectorAll('form');
        const formsData = [];

        forms.forEach((form, formIndex) => {
            const formData = {
                id: formIndex,
                action: form.action || window.location.href,
                method: form.method || 'GET',
                fields: []
            };

            // Extract input fields
            const inputs = form.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                if (input.type !== 'submit' && input.type !== 'button' && input.type !== 'reset') {
                    formData.fields.push({
                        name: input.name || input.id || `field_${Math.random().toString(36).substr(2, 9)}`,
                        type: input.type || 'text',
                        value: input.value || '',
                        placeholder: input.placeholder || '',
                        required: input.required || false
                    });
                }
            });

            if (formData.fields.length > 0) {
                formsData.push(formData);
            }
        });

        return formsData;
    }

    /**
     * Listen for messages from popup
     */
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'extractForms') {
            const forms = extractFormData();
            sendResponse({ forms: forms });
        }
        return true;
    });

    // Auto-extract forms when page loads
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            extractedForms = extractFormData();
        });
    } else {
        extractedForms = extractFormData();
    }

    // Re-extract forms when DOM changes
    const observer = new MutationObserver(() => {
        extractedForms = extractFormData();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
})();
