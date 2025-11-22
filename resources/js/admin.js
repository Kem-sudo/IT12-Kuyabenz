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
                this.setupReportsForm();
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
            <h2 class="text-2xl font-bold text-gray-900 mb-6">Menu Items Inventory</h2>
            <div class="bg-white rounded-lg shadow p-6 mb-6">
                <h3 class="text-lg font-semibold mb-4">Add/Update Inventory</h3>
                <form id="addInventoryForm" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input type="hidden" name="_token" value="${this.getCsrfToken()}">
                    <div>
                        <label for="menuItemSelect" class="block text-sm font-medium text-gray-700">Menu Item</label>
                        <select id="menuItemSelect" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                            <option value="">Select a menu item</option>
                        </select>
                    </div>
                    <div>
                        <label for="inventoryQuantity" class="block text-sm font-medium text-gray-700">Quantity to Add</label>
                        <input type="number" id="inventoryQuantity" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Number of portions">
                    </div>
                    <div class="flex items-end">
                        <button type="submit" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded">Add to Inventory</button>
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
        const today = new Date().toISOString().split('T')[0];
        return `
            <div id="reportsSection">
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Sales Reports</h2>
                
                <!-- Date Filter -->
                <div class="bg-white rounded-lg shadow p-6 mb-6">
                    <h3 class="text-lg font-semibold mb-4">Filter Reports by Date</h3>
                    <form id="dateFilterForm" class="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label for="reportDate" class="block text-sm font-medium text-gray-700">Select Date</label>
                            <input type="date" id="reportDate" value="${today}" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                        </div>
                        <div class="flex items-end">
                            <button type="submit" class="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded">Generate Report</button>
                        </div>
                        <div class="flex items-end">
                            <button type="button" id="todayReport" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Today's Report</button>
                        </div>
                        <div class="flex items-end">
                            <button type="button" id="yesterdayReport" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded">Yesterday's Report</button>
                        </div>
                    </form>
                </div>

                <!-- Sales Summary -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-lg font-semibold text-gray-900">Total Sales</h3>
                        <p id="todaySales" class="text-3xl font-bold text-orange-600">₱0.00</p>
                    </div>
                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-lg font-semibold text-gray-900">Total Orders</h3>
                        <p id="totalOrders" class="text-3xl font-bold text-blue-600">0</p>
                    </div>
                </div>

                <!-- Detailed Orders Table -->
                <div class="bg-white rounded-lg shadow">
                    <div class="p-6">
                        <h3 class="text-lg font-semibold mb-4">Order Details</h3>
                        <div class="overflow-x-auto">
                            <table class="min-w-full divide-y divide-gray-200">
                                <thead class="bg-gray-50">
                                    <tr>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order #</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cashier</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                    </tr>
                                </thead>
                                <tbody id="ordersTableBody" class="bg-white divide-y divide-gray-200">
                                    <tr>
                                        <td colspan="6" class="px-6 py-4 text-center text-gray-500">
                                            Select a date to generate report
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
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

    setupReportsForm() {
        const form = document.getElementById('dateFilterForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.loadReports();
            });
        }

        const todayBtn = document.getElementById('todayReport');
        if (todayBtn) {
            todayBtn.addEventListener('click', () => {
                const today = new Date().toISOString().split('T')[0];
                document.getElementById('reportDate').value = today;
                this.loadReports();
            });
        }

        const yesterdayBtn = document.getElementById('yesterdayReport');
        if (yesterdayBtn) {
            yesterdayBtn.addEventListener('click', () => {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                document.getElementById('reportDate').value = yesterday.toISOString().split('T')[0];
                this.loadReports();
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
        const dateInput = document.getElementById('reportDate');
        const selectedDate = dateInput ? dateInput.value : new Date().toISOString().split('T')[0];

        try {
            const response = await fetch(`/admin/sales-data?date=${selectedDate}`);
            const data = await response.json();
            
            console.log('Sales data loaded:', data);

            // Update sales figures
            document.getElementById('todaySales').textContent = `₱${(data.todaySales || 0).toFixed(2)}`;
            document.getElementById('totalOrders').textContent = data.totalOrders || 0;
            
            // Update orders table
            const container = document.getElementById('ordersTableBody');
            if (container) {
                if (data.recentOrders && data.recentOrders.length > 0) {
                    container.innerHTML = data.recentOrders.map(order => `
                        <tr class="hover:bg-gray-50">
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                ${order.order_id}
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                ${new Date(order.created_at).toLocaleTimeString()}
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                ${order.cashier}
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${order.order_type === 'dine_in' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}">
                                    ${order.order_type === 'dine_in' ? 'Dine In' : 'Take Out'}
                                </span>
                            </td>
                            <td class="px-6 py-4 text-sm text-gray-500">
                                ${order.items_count || 0} items
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-orange-600">
                                ₱${parseFloat(order.total).toFixed(2)}
                            </td>
                        </tr>
                    `).join('');
                } else {
                    container.innerHTML = `
                        <tr>
                            <td colspan="6" class="px-6 py-4 text-center text-gray-500">
                                No orders found for ${selectedDate}
                            </td>
                        </tr>
                    `;
                }
            }
        } catch (error) {
            console.error('Error loading reports:', error);
            const container = document.getElementById('ordersTableBody');
            if (container) {
                container.innerHTML = `
                    <tr>
                        <td colspan="6" class="px-6 py-4 text-center text-red-500">
                            Error loading sales data: ${error.message}
                        </td>
                    </tr>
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