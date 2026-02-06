// Options page script for Form Parameter Extractor
document.addEventListener('DOMContentLoaded', function() {
    // Get all form elements
    const elements = {
        defaultUsernameDict: document.getElementById('defaultUsernameDict'),
        defaultPasswordDict: document.getElementById('defaultPasswordDict'),
        defaultDirectoryDict: document.getElementById('defaultDirectoryDict'),
        hydraThreads: document.getElementById('hydraThreads'),
        hydraFailString: document.getElementById('hydraFailString'),
        hydraVerbose: document.getElementById('hydraVerbose'),
        spiderExtensions: document.getElementById('spiderExtensions'),
        spiderThreads: document.getElementById('spiderThreads'),
        outputFiles: document.getElementById('outputFiles'),
        autoExtract: document.getElementById('autoExtract'),
        showNotifications: document.getElementById('showNotifications'),
        darkMode: document.getElementById('darkMode')
    };

    const saveBtn = document.getElementById('saveSettings');
    const resetBtn = document.getElementById('resetSettings');
    const exportBtn = document.getElementById('exportSettings');
    const importBtn = document.getElementById('importSettings');
    const presetBtns = document.querySelectorAll('.preset-btn');
    const status = document.getElementById('status');

    // Default settings
    const defaultSettings = {
        defaultUsernameDict: '/usr/share/wordlists/seclists/Usernames/top-usernames-shortlist.txt',
        defaultPasswordDict: '/usr/share/wordlists/rockyou.txt',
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

    // Load settings from storage
    function loadSettings() {
        try {
            chrome.storage.sync.get(defaultSettings, function(items) {
                if (chrome.runtime.lastError) {
                    console.error('Storage error:', chrome.runtime.lastError);
                    showStatus('Error loading settings: ' + chrome.runtime.lastError.message, 'error');
                    return;
                }
                
                for (const [key, value] of Object.entries(items)) {
                    const element = elements[key];
                    if (element) {
                        if (element.type === 'checkbox') {
                            element.checked = value;
                        } else {
                            element.value = value;
                        }
                    }
                }
                
                // Apply dark mode if enabled
                if (items.darkMode) {
                    document.body.classList.add('dark-mode');
                }
                
                showStatus('Settings loaded successfully', 'success');
            });
        } catch (error) {
            console.error('Failed to load settings:', error);
            showStatus('Failed to load settings: ' + error.message, 'error');
        }
    }

    // Save settings to storage
    function saveSettings() {
        const settings = {};
        
        for (const [key, element] of Object.entries(elements)) {
            if (element.type === 'checkbox') {
                settings[key] = element.checked;
            } else if (element.type === 'number') {
                settings[key] = parseInt(element.value);
            } else {
                settings[key] = element.value;
            }
        }

        try {
            chrome.storage.sync.set(settings, function() {
                if (chrome.runtime.lastError) {
                    console.error('Storage error:', chrome.runtime.lastError);
                    showStatus('Error saving settings: ' + chrome.runtime.lastError.message, 'error');
                    return;
                }
                
                showStatus('Settings saved successfully!', 'success');
                
                // Apply dark mode immediately
                if (settings.darkMode) {
                    document.body.classList.add('dark-mode');
                } else {
                    document.body.classList.remove('dark-mode');
                }
            });
        } catch (error) {
            console.error('Failed to save settings:', error);
            showStatus('Failed to save settings: ' + error.message, 'error');
        }
    }

    // Reset to default settings
    function resetSettings() {
        if (confirm('Are you sure you want to reset all settings to defaults?')) {
            for (const [key, value] of Object.entries(defaultSettings)) {
                const element = elements[key];
                if (element) {
                    if (element.type === 'checkbox') {
                        element.checked = value;
                    } else {
                        element.value = value;
                    }
                }
            }
            showStatus('Settings reset to defaults', 'info');
        }
    }

    // Show status message
    function showStatus(message, type = 'info') {
        status.textContent = message;
        status.className = `status ${type}`;
        
        setTimeout(() => {
            status.textContent = '';
            status.className = 'status';
        }, 3000);
    }

    // Load preset configurations
    function loadPreset(presetType) {
        const presets = {
            kali: {
                defaultUsernameDict: '/usr/share/wordlists/seclists/Usernames/top-usernames-shortlist.txt',
                defaultPasswordDict: '/usr/share/wordlists/rockyou.txt',
                defaultDirectoryDict: '/usr/share/wordlists/dirb/common.txt',
                spiderExtensions: 'php,html,txt,js,css,asp,aspx,jsp'
            },
            parrot: {
                defaultUsernameDict: '/usr/share/wordlists/seclists/Usernames/Names/names.txt',
                defaultPasswordDict: '/usr/share/wordlists/rockyou.txt',
                defaultDirectoryDict: '/usr/share/wordlists/dirbuster/directory-list-2.3-medium.txt',
                spiderExtensions: 'php,html,txt,js,css,py,asp,aspx,jsp'
            },
            custom: {
                defaultUsernameDict: './wordlists/usernames.txt',
                defaultPasswordDict: './wordlists/passwords.txt',
                defaultDirectoryDict: './wordlists/directories.txt',
                spiderExtensions: 'php,html,txt,js,css'
            }
        };

        const preset = presets[presetType];
        if (preset) {
            for (const [key, value] of Object.entries(preset)) {
                const element = elements[key];
                if (element) {
                    element.value = value;
                }
            }
            
            // Update active preset button
            presetBtns.forEach(btn => btn.classList.remove('active'));
            document.querySelector(`[data-preset="${presetType}"]`).classList.add('active');
            
            showStatus(`${presetType.charAt(0).toUpperCase() + presetType.slice(1)} preset loaded`, 'info');
        }
    }

    // Export settings
    function exportSettings() {
        const settings = {};
        for (const [key, element] of Object.entries(elements)) {
            if (element.type === 'checkbox') {
                settings[key] = element.checked;
            } else if (element.type === 'number') {
                settings[key] = parseInt(element.value);
            } else {
                settings[key] = element.value;
            }
        }

        const dataStr = JSON.stringify(settings, null, 2);
        const blob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'form-extractor-settings.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showStatus('Settings exported successfully!', 'success');
    }

    // Import settings
    function importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    try {
                        const settings = JSON.parse(e.target.result);
                        
                        for (const [key, value] of Object.entries(settings)) {
                            const element = elements[key];
                            if (element) {
                                if (element.type === 'checkbox') {
                                    element.checked = value;
                                } else {
                                    element.value = value;
                                }
                            }
                        }
                        
                        showStatus('Settings imported successfully!', 'success');
                    } catch (error) {
                        showStatus('Error importing settings: Invalid file format', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        
        input.click();
    }

    // Event listeners
    saveBtn.addEventListener('click', saveSettings);
    resetBtn.addEventListener('click', resetSettings);
    exportBtn.addEventListener('click', exportSettings);
    importBtn.addEventListener('click', importSettings);

    // Preset button listeners
    presetBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            loadPreset(this.dataset.preset);
        });
    });

    // Dark mode toggle
    elements.darkMode.addEventListener('change', function() {
        if (this.checked) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    });

    // Load initial settings
    loadSettings();
});
