class AdminDashboard {
    constructor() {
        this.currentSection = 'accounts';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.showSection('accounts');
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.admin-nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const section = e.target.dataset.section;
                this.showSection(section);
            });
        });

        // Load initial content
        this.loadSectionContent('accounts');
    }

    // Get CSRF token safely
    getCsrfToken() {
        const metaTag = document.querySelector('meta[name="csrf-token"]');
        if (metaTag) {
            return metaTag.getAttribute('content');
        }
        
        // Fallback: try to get from forms
        const form = document.querySelector('form');
        if (form) {
            const input = form.querySelector('input[name="_token"]');
            if (input) {
                return input.value;
            }
        }
        
        console.error('CSRF token not found');
        return null;
    }

    async showSection(section) {
        this.currentSection = section;
        
        // Update active nav
        document.querySelectorAll('.admin-nav-btn').forEach(btn => {
            btn.classList.remove('border-orange-500', 'bg-orange-50');
            if (btn.dataset.section === section) {
                btn.classList.add('border-orange-500', 'bg-orange-50');
            }
        });

        await this.loadSectionContent(section);
    }

    async loadSectionContent(section) {
        const main = document.querySelector('main');
        
        switch(section) {
            case 'accounts':
                main.innerHTML = this.getAccountsSection();
                this.setupAccountsForm();
                await this.loadAccounts();
                break;
            case 'inventory':
                main.innerHTML = this.getInventorySection();
                this.setupInventoryForm();
                await this.loadInventory();
                break;
            case 'reports':
                main.innerHTML = this.getReportsSection();
                await this.loadReports();
                break;
        }
    }

    getAccountsSection() {
        return `
            <div id="accountsSection">
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Account Management</h2>
                <div class="bg-white rounded-lg shadow p-6 mb-6">
                    <h3 class="text-lg font-semibold mb-4">Create New Account</h3>
                    <form id="createAccountForm" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input type="hidden" name="_token" value="${this.getCsrfToken()}">
                        <div>
                            <label for="newUsername" class="block text-sm font-medium text-gray-700">Username</label>
                            <input type="text" id="newUsername" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                        </div>
                        <div>
                            <label for="newPassword" class="block text-sm font-medium text-gray-700">Password</label>
                            <input type="password" id="newPassword" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                        </div>
                        <div>
                            <label for="newRole" class="block text-sm font-medium text-gray-700">Role</label>
                            <select id="newRole" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                                <option value="cashier">Cashier</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        <div class="md:col-span-3">
                            <button type="submit" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded">Create Account</button>
                        </div>
                    </form>
                    <div id="accountMessage" class="mt-4"></div>
                </div>
                <div class="bg-white rounded-lg shadow">
                    <div class="p-6">
                        <h3 class="text-lg font-semibold mb-4">Existing Accounts</h3>
                        <div id="accountsList" class="space-y-2"></div>
                    </div>
                </div>
            </div>
        `;
    }

    getInventorySection() {
        return `
            <div id="inventorySection">
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Raw Materials Inventory</h2>
                <div class="bg-white rounded-lg shadow p-6 mb-6">
                    <h3 class="text-lg font-semibold mb-4">Add Inventory Item</h3>
                    <form id="addInventoryForm" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input type="hidden" name="_token" value="${this.getCsrfToken()}">
                        <div>
                            <label for="inventoryName" class="block text-sm font-medium text-gray-700">Item Name</label>
                            <input type="text" id="inventoryName" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                        </div>
                        <div>
                            <label for="inventoryQuantity" class="block text-sm font-medium text-gray-700">Quantity</label>
                            <input type="number" id="inventoryQuantity" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                        </div>
                        <div>
                            <label for="inventoryUnit" class="block text-sm font-medium text-gray-700">Unit</label>
                            <select id="inventoryUnit" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                                <option value="kg">Kilograms</option>
                                <option value="pcs">Pieces</option>
                                <option value="liters">Liters</option>
                                <option value="packs">Packs</option>
                            </select>
                        </div>
                        <div class="md:col-span-3">
                            <button type="submit" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded">Add Item</button>
                        </div>
                    </form>
                    <div id="inventoryMessage" class="mt-4"></div>
                </div>
                <div class="bg-white rounded-lg shadow">
                    <div class="p-6">
                        <h3 class="text-lg font-semibold mb-4">Current Inventory</h3>
                        <div id="inventoryList" class="space-y-2"></div>
                    </div>
                </div>
            </div>
        `;
    }

    getReportsSection() {
        return `
            <div id="reportsSection">
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Sales Reports</h2>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-lg font-semibold text-gray-900">Today's Sales</h3>
                        <p id="todaySales" class="text-3xl font-bold text-orange-600">₱0.00</p>
                    </div>
                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-lg font-semibold text-gray-900">Total Orders</h3>
                        <p id="totalOrders" class="text-3xl font-bold text-blue-600">0</p>
                    </div>
                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-lg font-semibold text-gray-900">Average Order</h3>
                        <p id="averageOrder" class="text-3xl font-bold text-green-600">₱0.00</p>
                    </div>
                </div>
                <div class="bg-white rounded-lg shadow">
                    <div class="p-6">
                        <h3 class="text-lg font-semibold mb-4">Recent Orders</h3>
                        <div id="recentOrders" class="space-y-2">
                            <div class="text-center py-8 text-gray-500">
                                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-2"></div>
                                Loading orders...
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    setupAccountsForm() {
        const form = document.getElementById('createAccountForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.createAccount();
            });
        }
    }

    setupInventoryForm() {
        const form = document.getElementById('addInventoryForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.addInventory();
            });
        }
    }

    async createAccount() {
        const username = document.getElementById('newUsername').value;
        const password = document.getElementById('newPassword').value;
        const role = document.getElementById('newRole').value;
        const messageDiv = document.getElementById('accountMessage');

        const csrfToken = this.getCsrfToken();
        if (!csrfToken) {
            messageDiv.innerHTML = `<div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">CSRF token missing. Please refresh the page.</div>`;
            return;
        }

        try {
            const response = await fetch('/admin/accounts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify({
                    username: username,
                    password: password,
                    role: role
                })
            });

            const result = await response.json();

            if (result.success) {
                messageDiv.innerHTML = `<div class="p-3 bg-green-100 border border-green-400 text-green-700 rounded">${result.message}</div>`;
                document.getElementById('createAccountForm').reset();
                await this.loadAccounts();
            } else {
                messageDiv.innerHTML = `<div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">${result.message}</div>`;
            }
        } catch (error) {
            console.error('Error creating account:', error);
            messageDiv.innerHTML = `<div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">Error creating account: ${error.message}</div>`;
        }
    }

    async addInventory() {
        const name = document.getElementById('inventoryName').value;
        const quantity = document.getElementById('inventoryQuantity').value;
        const unit = document.getElementById('inventoryUnit').value;
        const messageDiv = document.getElementById('inventoryMessage');

        const csrfToken = this.getCsrfToken();
        if (!csrfToken) {
            messageDiv.innerHTML = `<div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">CSRF token missing. Please refresh the page.</div>`;
            return;
        }

        try {
            const response = await fetch('/inventory', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify({
                    name: name,
                    quantity: parseInt(quantity),
                    unit: unit
                })
            });

            const result = await response.json();

            if (response.ok) {
                messageDiv.innerHTML = `<div class="p-3 bg-green-100 border border-green-400 text-green-700 rounded">Inventory item added successfully!</div>`;
                document.getElementById('addInventoryForm').reset();
                await this.loadInventory();
            } else {
                messageDiv.innerHTML = `<div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">Error: ${result.message || 'Failed to add inventory item'}</div>`;
            }
        } catch (error) {
            console.error('Error adding inventory:', error);
            messageDiv.innerHTML = `<div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">Error adding inventory: ${error.message}</div>`;
        }
    }

    async loadAccounts() {
        try {
            const response = await fetch('/admin/accounts');
            const accounts = await response.json();
            
            const container = document.getElementById('accountsList');
            if (container) {
                container.innerHTML = accounts.map(account => `
                    <div class="flex justify-between items-center p-3 border rounded">
                        <div>
                            <span class="font-medium">${account.username}</span>
                            <span class="ml-2 px-2 py-1 text-xs rounded ${account.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}">${account.role}</span>
                            <span class="ml-2 text-xs text-gray-500">Created: ${new Date(account.created_at).toLocaleDateString()}</span>
                        </div>
                        <button onclick="adminDashboard.deleteAccount(${account.id})" class="text-red-600 hover:text-red-800 text-sm">Delete</button>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading accounts:', error);
        }
    }

    async loadInventory() {
        try {
            const response = await fetch('/inventory');
            const inventory = await response.json();
            
            const container = document.getElementById('inventoryList');
            if (container) {
                container.innerHTML = inventory.map(item => `
                    <div class="flex justify-between items-center p-3 border rounded">
                        <div>
                            <span class="font-medium">${item.name}</span>
                            <span class="ml-2 text-gray-600">${item.quantity} ${item.unit}</span>
                        </div>
                        <button onclick="adminDashboard.deleteInventory(${item.id})" class="text-red-600 hover:text-red-800 text-sm">Delete</button>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading inventory:', error);
        }
    }

    async loadReports() {
        try {
            const response = await fetch('/admin/sales-data');
            const data = await response.json();
            
            console.log('Sales data loaded:', data); // Debug log
            
            // Update sales figures
            document.getElementById('todaySales').textContent = `₱${(data.todaySales || 0).toFixed(2)}`;
            document.getElementById('totalOrders').textContent = data.totalOrders || 0;
            document.getElementById('averageOrder').textContent = `₱${(data.averageOrder || 0).toFixed(2)}`;
            
            // Update recent orders
            const container = document.getElementById('recentOrders');
            if (container) {
                if (data.recentOrders && data.recentOrders.length > 0) {
                    container.innerHTML = data.recentOrders.map(order => `
                        <div class="flex justify-between items-center p-3 border rounded bg-white hover:bg-gray-50">
                            <div class="flex-1">
                                <div class="font-medium text-gray-900">Order #${order.order_id}</div>
                                <div class="text-sm text-gray-600">
                                    ${new Date(order.created_at).toLocaleString()} • by ${order.cashier}
                                </div>
                            </div>
                            <div class="text-right">
                                <div class="font-bold text-orange-600 text-lg">₱${parseFloat(order.total).toFixed(2)}</div>
                                <div class="text-xs text-gray-500">${order.items_count || 0} items</div>
                            </div>
                        </div>
                    `).join('');
                } else {
                    container.innerHTML = `
                        <div class="text-center py-8 text-gray-500">
                            <div class="text-lg mb-2">📊</div>
                            No orders found for today
                            <div class="text-sm mt-2">Orders will appear here once they are processed</div>
                        </div>
                    `;
                }
            }
        } catch (error) {
            console.error('Error loading reports:', error);
            const container = document.getElementById('recentOrders');
            if (container) {
                container.innerHTML = `
                    <div class="text-center py-8 text-red-500">
                        <div class="text-lg mb-2">❌</div>
                        Error loading sales data
                        <div class="text-sm mt-2">${error.message}</div>
                    </div>
                `;
            }
        }
    }

    async deleteAccount(id) {
        if (!confirm('Are you sure you want to delete this account?')) {
            return;
        }

        const csrfToken = this.getCsrfToken();
        if (!csrfToken) {
            alert('CSRF token missing. Please refresh the page.');
            return;
        }

        try {
            const response = await fetch(`/admin/accounts/${id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': csrfToken
                }
            });

            const result = await response.json();

            if (result.success) {
                await this.loadAccounts();
            } else {
                alert(result.message);
            }
        } catch (error) {
            console.error('Error deleting account:', error);
            alert('Error deleting account');
        }
    }

    async deleteInventory(id) {
        if (!confirm('Are you sure you want to delete this inventory item?')) {
            return;
        }

        const csrfToken = this.getCsrfToken();
        if (!csrfToken) {
            alert('CSRF token missing. Please refresh the page.');
            return;
        }

        try {
            const response = await fetch(`/inventory/${id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': csrfToken
                }
            });

            const result = await response.json();

            if (result.success) {
                await this.loadInventory();
            } else {
                alert(result.message || 'Error deleting inventory item');
            }
        } catch (error) {
            console.error('Error deleting inventory:', error);
            alert('Error deleting inventory item');
        }
    }
}

const adminDashboard = new AdminDashboard();