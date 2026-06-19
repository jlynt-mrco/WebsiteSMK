if (!window.hasOwnProperty('API_URL')) {
    Object.defineProperty(window, 'API_URL', {
        get: () => window.location.pathname.includes('/menu/') ? '../api.php' : (window.location.pathname.includes('/adminskanesa/') ? '../api.php' : './api.php'),
        configurable: true
    });
}
if (!window.hasOwnProperty('UPLOAD_URL')) {
    Object.defineProperty(window, 'UPLOAD_URL', {
        get: () => window.location.pathname.includes('/menu/') ? '../upload.php' : (window.location.pathname.includes('/adminskanesa/') ? '../upload.php' : './upload.php'),
        configurable: true
    });
}

// Helper to determine if we are running in an active server with PHP support
let isServerMode = false;
let checkPromise = null;

function checkServerMode() {
    if (checkPromise) return checkPromise;
    
    checkPromise = new Promise(async (resolve) => {
        try {
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), 1500); // 1.5s timeout limit
            
            const res = await fetch(`${API_URL}?action=check`, { 
                method: 'GET',
                signal: controller.signal
            });
            clearTimeout(id);
            if (res.ok) {
                const data = await res.json();
                if (data.status === 'ok') {
                    isServerMode = true;
                    resolve(true);
                    return;
                }
            }
        } catch(e) {}
        isServerMode = false;
        resolve(false);
    });
    
    return checkPromise;
}

// Global DB actions
window.DB = {
    async load(key, defaultData) {
        await checkServerMode();
        
        if (isServerMode) {
            try {
                const res = await fetch(`${API_URL}?action=get_data&key=${key}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.status !== 'error') {
                        return data.data;
                    }
                }
            } catch(e) {
                console.warn("Fetch failed, reading from localStorage as fallback", e);
            }
        }
        
        // LocalStorage fallback
        let dataToReturn = null;
        let localData = localStorage.getItem(key);
        if (!localData) {
            dataToReturn = defaultData;
            localStorage.setItem(key, JSON.stringify(defaultData));
        } else {
            try {
                dataToReturn = JSON.parse(localData);
            } catch (parseErr) {
                console.warn(`Failed to parse localStorage key "${key}":`, parseErr);
                dataToReturn = defaultData;
                localStorage.setItem(key, JSON.stringify(defaultData));
            }
        }
        
        // Auto-sync fallback data back to server
        if (isServerMode) {
            try {
                await fetch(`${API_URL}?action=save_data`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: key, data: dataToReturn })
                });
            } catch(e) {
                console.warn("Auto-sync fallback to server failed", e);
            }
        }
        
        return dataToReturn;
    },

    async save(key, data) {
        await checkServerMode();
        
        if (isServerMode) {
            try {
                const res = await fetch(`${API_URL}?action=save_data`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: key, data: data })
                });
                if (res.ok) {
                    const resData = await res.json();
                    if (resData.status === 'success') {
                        return true;
                    }
                }
            } catch(e) {
                console.warn("Save to server failed, writing to localStorage as fallback", e);
            }
        }
        
        // LocalStorage fallback
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    },

    async uploadFile(file, folderName = '') {
        await checkServerMode();
        
        if (isServerMode) {
            try {
                const formData = new FormData();
                formData.append('image', file);
                if (folderName) {
                    formData.append('folder', folderName);
                }
                
                const res = await fetch(UPLOAD_URL, {
                    method: 'POST',
                    body: formData
                });
                if (res.ok) {
                    const resData = await res.json();
                    if (resData.status === 'success') {
                        // Return the path on server (relative to root)
                        // Prepend prefix based on execution path
                        const pathPrefix = window.location.pathname.includes('/menu/') || window.location.pathname.includes('/adminskanesa/') ? '../' : './';
                        return pathPrefix + resData.url; 
                    }
                }
            } catch(e) {
                console.error("Server upload failed, falling back to base64", e);
            }
        }
        
        // LocalStorage fallback - convert to base64 string
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (err) => reject(err);
            reader.readAsDataURL(file);
        });
    }
};
