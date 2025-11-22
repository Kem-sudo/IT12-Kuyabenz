class MenuManagement {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        const form = document.getElementById('addMenuForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.addMenuItem();
            });
        }
    }

    getCsrfToken() {
        const metaTag = document.querySelector('meta[name="csrf-token"]');
        return metaTag ? metaTag.getAttribute('content') : null;
    }

    async addMenuItem() {
        const form = document.getElementById('addMenuForm');
        const formData = new FormData(form);
        
        // Convert available value to boolean
        const availableValue = document.getElementById('menuAvailable').value;
        formData.set('available', availableValue === 'true');

        const messageDiv = document.getElementById('menuMessage');
        const submitButton = form.querySelector('button[type="submit"]');
        
        // Show loading state
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Adding...';
        submitButton.disabled = true;

        try {
            const csrfToken = this.getCsrfToken();
            if (!csrfToken) {
                throw new Error('CSRF token not found');
            }

            const response = await fetch('/menu-items', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken
                    // Don't set Content-Type for FormData - let browser set it with boundary
                },
                body: formData
            });

            // Check if response is JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                console.error('Non-JSON response:', text.substring(0, 200));
                throw new Error('Server returned non-JSON response. You might need to login again.');
            }

            const result = await response.json();

            if (response.ok && result.success) {
                messageDiv.innerHTML = `<div class="p-3 bg-green-100 border border-green-400 text-green-700 rounded">${result.message}</div>`;
                form.reset();
                // Reload the page to show the new item
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } else {
                messageDiv.innerHTML = `<div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">Error: ${result.message || 'Failed to add menu item'}</div>`;
            }
        } catch (error) {
            console.error('Error adding menu item:', error);
            let errorMessage = error.message;
            
            if (error.message.includes('non-JSON response')) {
                errorMessage = 'Session may have expired. Please refresh the page and try again.';
            }
            
            messageDiv.innerHTML = `<div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">Error: ${errorMessage}</div>`;
        } finally {
            // Restore button state
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    }
}

const menuManagement = new MenuManagement();

// Global functions for HTML onclick
async function toggleMenuAvailability(id) {
    if (!confirm('Are you sure you want to change the availability of this menu item?')) {
        return;
    }

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (!csrfToken) {
        alert('CSRF token not found. Please refresh the page.');
        return;
    }

    try {
        const response = await fetch(`/menu-items/${id}/toggle`, {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': csrfToken,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            window.location.reload();
        } else {
            const result = await response.json();
            alert(result.message || 'Error toggling menu item availability');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error toggling menu item availability');
    }
}

async function deleteMenuItem(id) {
    if (!confirm('Are you sure you want to delete this menu item? This action cannot be undone.')) {
        return;
    }

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (!csrfToken) {
        alert('CSRF token not found. Please refresh the page.');
        return;
    }

    try {
        const response = await fetch(`/menu-items/${id}`, {
            method: 'DELETE',
            headers: {
                'X-CSRF-TOKEN': csrfToken
            }
        });

        const result = await response.json();

        if (result.success) {
            window.location.reload();
        } else {
            alert(result.message || 'Error deleting menu item');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting menu item');
    }
}