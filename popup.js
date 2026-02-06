// Popup script for Form Parameter Extractor
document.addEventListener('DOMContentLoaded', function() {
    const extractBtn = document.getElementById('extractBtn');
    const settingsBtn = document.getElementById('settingsBtn');
    const status = document.getElementById('status');
    const formsContainer = document.getElementById('formsContainer');
    const commandsSection = document.getElementById('commandsSection');
    const commandText = document.getElementById('commandText');
    const copyBtn = document.getElementById('copyBtn');
    const templateBtns = document.querySelectorAll('.template-btn');
    
    // Dictionary input elements
    const usernameDict = document.getElementById('usernameDict');
    const passwordDict = document.getElementById('passwordDict');
    const directoryDict = document.getElementById('directoryDict');

    // Check if all elements exist
    if (!extractBtn || !settingsBtn || !usernameDict || !passwordDict || !directoryDict) {
        console.error('Some popup elements are missing');
        return;
    }

    let currentForms = [];
    let selectedForm = null;
    let settings = {};

    // Load settings from storage
    function loadSettings() {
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

        try {
            chrome.storage.sync.get(defaultSettings, function(items) {
                if (chrome.runtime.lastError) {
                    console.error('Storage error:', chrome.runtime.lastError);
                    settings = defaultSettings;
                } else {
                    settings = items;
                }
                
                // Update dictionary inputs with saved values
                usernameDict.value = settings.defaultUsernameDict;
                passwordDict.value = settings.defaultPasswordDict;
                directoryDict.value = settings.defaultDirectoryDict;
                
                // Auto-extract if enabled
                if (settings.autoExtract) {
                    setTimeout(() => {
                        extractBtn.click();
                    }, 100);
                }
            });
        } catch (error) {
            console.error('Failed to load settings:', error);
            settings = defaultSettings;
            
            // Set default values
            usernameDict.value = settings.defaultUsernameDict;
            passwordDict.value = settings.defaultPasswordDict;
            directoryDict.value = settings.defaultDirectoryDict;
        }
    }

    // Settings button handler
    settingsBtn.addEventListener('click', function() {
        try {
            chrome.runtime.openOptionsPage();
        } catch (error) {
            console.error('Error opening options page:', error);
            // Fallback: try to open in new tab
            chrome.tabs.create({url: 'options.html'});
        }
    });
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
            const template = this.dataset.template;
            
            // Check if form is required for this tool
            if (!selectedForm && !isSpideringTool(template)) {
                alert('Please select a form first');
                return;
            }

            // Remove active class from all buttons
            templateBtns.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            generateCommand(template);
        });
    });

    // Copy to clipboard
    copyBtn.addEventListener('click', function() {
        commandText.select();
        document.execCommand('copy');
        
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        
        // Show notification if enabled
        if (settings.showNotifications) {
            status.textContent = 'Command copied to clipboard!';
            status.className = 'status success';
            setTimeout(() => {
                status.textContent = '';
                status.className = 'status';
            }, 2000);
        }
        
        setTimeout(() => {
            copyBtn.textContent = originalText;
        }, 1000);
    });

    // Dictionary input change handlers
    [usernameDict, passwordDict, directoryDict].forEach(input => {
        input.addEventListener('input', function() {
            // Regenerate command if there's an active template
            const activeBtn = document.querySelector('.template-btn.active');
            if (activeBtn) {
                generateCommand(activeBtn.dataset.template);
            }
        });
    });

    // Generate command based on template
    function generateCommand(template) {
        if (!selectedForm && !isSpideringTool(template)) return;

        const url = selectedForm ? new URL(selectedForm.action) : new URL(window.location.href);
        const hostname = url.hostname;
        const baseUrl = `${url.protocol}//${url.hostname}${url.port ? ':' + url.port : ''}`;
        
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
            // New spidering tools
            case 'dirb':
                command = generateDirbCommand(baseUrl);
                break;
            case 'gobuster':
                command = generateGobusterCommand(baseUrl);
                break;
            case 'dirsearch':
                command = generateDirsearchCommand(baseUrl);
                break;
            case 'feroxbuster':
                command = generateFeroxbusterCommand(baseUrl);
                break;
            case 'wfuzz':
                command = generateWfuzzCommand(baseUrl);
                break;
        }
        
        commandText.value = command;
    }

    // Check if tool is a spidering tool (doesn't need form)
    function isSpideringTool(template) {
        return ['dirb', 'gobuster', 'dirsearch', 'feroxbuster', 'wfuzz'].includes(template);
    }

    function generateHydraCommand() {
        const url = new URL(selectedForm.action);
        const hostname = url.hostname;
        const path = url.pathname;
        
        // Get dictionary values
        const userList = usernameDict.value || settings.defaultUsernameDict;
        const passList = passwordDict.value || settings.defaultPasswordDict;
        const threads = settings.hydraThreads || 4;
        const failString = settings.hydraFailString || 'Fallo';
        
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

        let command = `hydra -L ${userList} -P ${passList} ${hostname} http-post-form "${path}:${formData}:${failString}" -t ${threads}`;
        
        if (settings.hydraVerbose) {
            command += ' -V';
        }
        
        return command;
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

    // New spidering tool functions
    function generateDirbCommand(baseUrl) {
        const dictPath = directoryDict.value || settings.defaultDirectoryDict;
        let command = `dirb ${baseUrl} ${dictPath}`;
        if (settings.outputFiles) {
            command += ' -o dirb_results.txt';
        }
        return command;
    }

    function generateGobusterCommand(baseUrl) {
        const dictPath = directoryDict.value || settings.defaultDirectoryDict;
        const extensions = settings.spiderExtensions || 'php,html,txt,js,css';
        const threads = settings.spiderThreads || 10;
        
        let command = `gobuster dir -u ${baseUrl} -w ${dictPath} -x ${extensions} -t ${threads}`;
        if (settings.outputFiles) {
            command += ' -o gobuster_results.txt';
        }
        return command;
    }

    function generateDirsearchCommand(baseUrl) {
        const dictPath = directoryDict.value || settings.defaultDirectoryDict;
        const extensions = settings.spiderExtensions || 'php,html,txt,js,css';
        const threads = settings.spiderThreads || 10;
        
        let command = `dirsearch -u ${baseUrl} -w ${dictPath} -e ${extensions} -t ${threads} --format=simple`;
        if (settings.outputFiles) {
            command += ' -o dirsearch_results.txt';
        }
        return command;
    }

    function generateFeroxbusterCommand(baseUrl) {
        const dictPath = directoryDict.value || settings.defaultDirectoryDict;
        const extensions = settings.spiderExtensions || 'php,html,txt,js,css';
        const threads = settings.spiderThreads || 10;
        
        let command = `feroxbuster -u ${baseUrl} -w ${dictPath} -x ${extensions} -t ${threads}`;
        if (settings.outputFiles) {
            command += ' -o feroxbuster_results.txt';
        }
        return command;
    }

    function generateWfuzzCommand(baseUrl) {
        const dictPath = directoryDict.value || settings.defaultDirectoryDict;
        const threads = settings.spiderThreads || 10;
        
        return `wfuzz -c -z file,${dictPath} --hc 404 -t ${threads} ${baseUrl}/FUZZ`;
    }

    // Load initial settings and auto-extract forms when popup opens
    loadSettings();
});
