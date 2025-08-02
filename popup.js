// Popup script for Form Parameter Extractor
document.addEventListener('DOMContentLoaded', function() {
    const extractBtn = document.getElementById('extractBtn');
    const status = document.getElementById('status');
    const formsContainer = document.getElementById('formsContainer');
    const commandsSection = document.getElementById('commandsSection');
    const commandText = document.getElementById('commandText');
    const copyBtn = document.getElementById('copyBtn');
    const templateBtns = document.querySelectorAll('.template-btn');

    let currentForms = [];
    let selectedForm = null;

    // Extract forms from current page
    extractBtn.addEventListener('click', function() {
        status.textContent = 'Extracting forms...';
        status.className = 'status';

        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            chrome.tabs.sendMessage(tabs[0].id, {action: 'extractForms'}, function(response) {
                if (chrome.runtime.lastError) {
                    status.textContent = 'Error: Could not access page content';
                    status.className = 'status error';
                    return;
                }

                if (response && response.forms) {
                    currentForms = response.forms;
                    displayForms(currentForms);
                    status.textContent = `Found ${currentForms.length} form(s)`;
                    status.className = 'status success';
                } else {
                    status.textContent = 'No forms found on this page';
                    status.className = 'status';
                    formsContainer.innerHTML = '<div class="no-forms">No forms detected</div>';
                }
            });
        });
    });

    // Display extracted forms
    function displayForms(forms) {
        if (forms.length === 0) {
            formsContainer.innerHTML = '<div class="no-forms">No forms detected</div>';
            commandsSection.style.display = 'none';
            return;
        }

        let html = '';
        forms.forEach((form, index) => {
            const fieldsHtml = form.fields.map(field => 
                `<span class="field-item">${field.name} (${field.type})</span>`
            ).join('');

            html += `
                <div class="form-item" data-form-index="${index}">
                    <div class="form-title">Form ${index + 1}</div>
                    <div class="form-details">
                        <strong>Action:</strong> ${form.action}<br>
                        <strong>Method:</strong> ${form.method.toUpperCase()}<br>
                        <strong>Fields:</strong> ${form.fields.length}
                    </div>
                    <div class="form-fields">${fieldsHtml}</div>
                </div>
            `;
        });

        formsContainer.innerHTML = html;

        // Add click handlers for form selection
        document.querySelectorAll('.form-item').forEach(item => {
            item.addEventListener('click', function() {
                // Remove previous selection
                document.querySelectorAll('.form-item').forEach(i => i.classList.remove('selected'));
                
                // Select current form
                this.classList.add('selected');
                const formIndex = parseInt(this.dataset.formIndex);
                selectedForm = forms[formIndex];
                
                // Show commands section
                commandsSection.style.display = 'block';
                
                // Generate default command (Hydra)
                generateCommand('hydra');
            });
        });
    }

    // Template button handlers
    templateBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            if (!selectedForm) {
                alert('Please select a form first');
                return;
            }

            // Remove active class from all buttons
            templateBtns.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            const template = this.dataset.template;
            generateCommand(template);
        });
    });

    // Copy to clipboard
    copyBtn.addEventListener('click', function() {
        commandText.select();
        document.execCommand('copy');
        
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
            copyBtn.textContent = originalText;
        }, 1000);
    });

    // Generate command based on template
    function generateCommand(template) {
        if (!selectedForm) return;

        const url = new URL(selectedForm.action);
        const hostname = url.hostname;
        const path = url.pathname;
        
        let command = '';
        
        switch (template) {
            case 'hydra':
                command = generateHydraCommand();
                break;
            case 'curl':
                command = generateCurlCommand();
                break;
            case 'burp':
                command = generateBurpCommand();
                break;
            case 'sqlmap':
                command = generateSqlmapCommand();
                break;
            case 'ffuf':
                command = generateFfufCommand();
                break;
        }
        
        commandText.value = command;
    }

    function generateHydraCommand() {
        const url = new URL(selectedForm.action);
        const hostname = url.hostname;
        const path = url.pathname;
        
        // Build form data string
        const formData = selectedForm.fields.map(field => {
            if (field.type === 'password' || field.name.toLowerCase().includes('pass')) {
                return `${field.name}=^PASS^`;
            } else if (field.name.toLowerCase().includes('user') || field.name.toLowerCase().includes('email')) {
                return `${field.name}=^USER^`;
            } else {
                return `${field.name}=${field.value || 'VALUE'}`;
            }
        }).join('&');

        return `hydra -L usuarios.txt -P contraseñas.txt ${hostname} http-post-form "${path}:${formData}:Fallo" -t 4`;
    }

    function generateCurlCommand() {
        const formData = selectedForm.fields.map(field => {
            return `${field.name}=${field.value || 'VALUE'}`;
        }).join('&');

        if (selectedForm.method.toUpperCase() === 'POST') {
            return `curl -X POST "${selectedForm.action}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "${formData}"`;
        } else {
            return `curl "${selectedForm.action}?${formData}"`;
        }
    }

    function generateBurpCommand() {
        const fields = selectedForm.fields.map(field => {
            return `${field.name}: ${field.value || 'VALUE'}`;
        }).join('\\n');

        return `Burp Suite Intruder Payload Positions:
Target: ${selectedForm.action}
Method: ${selectedForm.method.toUpperCase()}

Form Fields:
${fields}

Configure payloads for parameters that need fuzzing.`;
    }

    function generateSqlmapCommand() {
        const url = selectedForm.action;
        const formData = selectedForm.fields.map(field => {
            return `${field.name}=${field.value || 'VALUE'}`;
        }).join('&');

        if (selectedForm.method.toUpperCase() === 'POST') {
            return `sqlmap -u "${url}" --data="${formData}" --dbs --batch`;
        } else {
            return `sqlmap -u "${url}?${formData}" --dbs --batch`;
        }
    }

    function generateFfufCommand() {
        const url = selectedForm.action;
        
        // Find the first text field for fuzzing
        const fuzzField = selectedForm.fields.find(field => 
            field.type === 'text' || field.type === 'search'
        );
        
        if (!fuzzField) {
            return `# No suitable field found for fuzzing`;
        }

        const formData = selectedForm.fields.map(field => {
            if (field.name === fuzzField.name) {
                return `${field.name}=FUZZ`;
            }
            return `${field.name}=${field.value || 'VALUE'}`;
        }).join('&');

        if (selectedForm.method.toUpperCase() === 'POST') {
            return `ffuf -w wordlist.txt -u "${url}" -d "${formData}" -H "Content-Type: application/x-www-form-urlencoded"`;
        } else {
            return `ffuf -w wordlist.txt -u "${url}?${formData}"`;
        }
    }

    // Auto-extract forms when popup opens
    extractBtn.click();
});
