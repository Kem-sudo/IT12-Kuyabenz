class CashierPOS {
    constructor() {
        this.currentOrder = [];
        this.isProcessing = false;
        this.orderType = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateOrderDisplay();
    }

    setupEventListeners() {
        // Order type buttons
        const dineInBtn = document.getElementById('dineInBtn');
        const takeOutBtn = document.getElementById('takeOutBtn');
        
        if (dineInBtn) {
            dineInBtn.addEventListener('click', () => {
                this.setOrderType('dine_in');
            });
        }
        
        if (takeOutBtn) {
            takeOutBtn.addEventListener('click', () => {
                this.setOrderType('take_out');
            });
        }

        // Payment calculation
        const cashInput = document.getElementById('cashReceived');
        if (cashInput) {
            cashInput.addEventListener('input', () => {
                this.calculateChange();
            });
        }

        // Clear order button
        const clearBtn = document.getElementById('clearOrder');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearOrder();
            });
        }

        // Process order button
        const processBtn = document.getElementById('processOrder');
        if (processBtn) {
            processBtn.addEventListener('click', () => {
                this.processOrder();
            });
        }
    }

    setOrderType(type) {
        this.orderType = type;
        
        // Update button styles
        const dineInBtn = document.getElementById('dineInBtn');
        const takeOutBtn = document.getElementById('takeOutBtn');
        const orderTypeDisplay = document.getElementById('orderTypeDisplay');
        
        if (dineInBtn && takeOutBtn && orderTypeDisplay) {
            // Reset all buttons
            dineInBtn.classList.remove('bg-green-600', 'ring-2', 'ring-green-300');
            takeOutBtn.classList.remove('bg-blue-600', 'ring-2', 'ring-blue-300');
            
            dineInBtn.classList.add('bg-green-500');
            takeOutBtn.classList.add('bg-blue-500');
            
            // Highlight selected button
            if (type === 'dine_in') {
                dineInBtn.classList.remove('bg-green-500');
                dineInBtn.classList.add('bg-green-600', 'ring-2', 'ring-green-300');
                orderTypeDisplay.innerHTML = ' <strong>Dine In</strong> Order';
                orderTypeDisplay.className = 'mt-2 text-center text-xs font-semibold text-green-700';
            } else if (type === 'take_out') {
                takeOutBtn.classList.remove('bg-blue-500');
                takeOutBtn.classList.add('bg-blue-600', 'ring-2', 'ring-blue-300');
                orderTypeDisplay.innerHTML = ' <strong>Take Out</strong> Order';
                orderTypeDisplay.className = 'mt-2 text-center text-xs font-semibold text-blue-700';
            }
        }
        
        this.updateProcessButton();
    }
addToOrder(itemId) {
    console.log('Adding item to order, ID:', itemId);
    
    // Find the menu item from the page using data attributes
    const menuItemElement = document.querySelector(`[data-id="${itemId}"]`);
    
    if (!menuItemElement) {
        console.error('Menu item element not found for ID:', itemId);
        return;
    }

    // Check if item is available
    const isAvailable = menuItemElement.getAttribute('data-available') === 'true';
    if (!isAvailable) {
        alert('This item is currently unavailable and cannot be added to the order.');
        return;
    }

    // Get data from attributes (more reliable than parsing text)
    const name = menuItemElement.getAttribute('data-name');
    const price = parseFloat(menuItemElement.getAttribute('data-price'));

    console.log('Item data:', { name, price, itemId, available: isAvailable });

    // Validate data
    if (!name || isNaN(price)) {
        console.error('Invalid item data:', { name, price, itemId });
        alert('Error: Could not add item to order. Please try again.');
        return;
    }

    const existingItem = this.currentOrder.find(item => item.id == itemId);
    if (existingItem) {
        existingItem.quantity += 1;
        console.log('Increased quantity for:', name, 'New quantity:', existingItem.quantity);
    } else {
        this.currentOrder.push({
            id: itemId,
            name: name,
            price: price,
            quantity: 1
        });
        console.log('Added new item:', name);
    }
    
    this.updateOrderDisplay();
}

    removeFromOrder(itemId) {
        console.log('Removing item from order, ID:', itemId);
        
        const existingItem = this.currentOrder.find(item => item.id == itemId);
        if (existingItem) {
            if (existingItem.quantity > 1) {
                // Decrease quantity by 1
                existingItem.quantity -= 1;
                console.log('Decreased quantity for:', existingItem.name, 'New quantity:', existingItem.quantity);
            } else {
                // Remove item completely if quantity is 1
                this.currentOrder = this.currentOrder.filter(item => item.id != itemId);
                console.log('Removed item completely');
            }
        }
        this.updateOrderDisplay();
    }

    updateOrderDisplay() {
        const container = document.getElementById('orderItems');
        const subtotalElement = document.getElementById('orderSubtotal');
        const totalElement = document.getElementById('orderTotal');
        
        if (!container) {
            console.error('Order items container not found');
            return;
        }

        const total = this.currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        console.log('Updating order display. Items:', this.currentOrder.length, 'Total:', total);
        
        // Update order items list
        if (this.currentOrder.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <p>No items in order</p>
                    <p class="text-sm">Click menu items to add them</p>
                </div>
            `;
        } else {
            container.innerHTML = this.currentOrder.map(item => `
                <div class="flex justify-between items-center p-2 border rounded bg-white">
                    <div class="flex-1">
                        <span class="font-medium text-sm">${item.name}</span>
                        <span class="text-gray-600 text-xs"> x${item.quantity}</span>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="font-bold text-orange-600 text-sm">₱${(item.price * item.quantity).toFixed(2)}</span>
                        <button onclick="cashierPOS.removeFromOrder(${item.id})" 
                                class="text-red-600 hover:text-red-800 text-sm font-bold w-5 h-5 flex items-center justify-center rounded-full hover:bg-red-100"
                                title="Remove one item">
                            ×
                        </button>
                    </div>
                </div>
            `).join('');
        }

        // Update totals
        if (subtotalElement) subtotalElement.textContent = `₱${total.toFixed(2)}`;
        if (totalElement) totalElement.textContent = `₱${total.toFixed(2)}`;
        
        // Update payment section
        this.calculateChange();
        this.updateProcessButton();
    }

    updateProcessButton() {
        const processButton = document.getElementById('processOrder');
        if (!processButton) return;

        const hasItems = this.currentOrder.length > 0;
        const hasOrderType = this.orderType !== null;
        const hasValidPayment = this.isPaymentValid();

        processButton.disabled = !(hasItems && hasOrderType && hasValidPayment);
        
        if (!hasOrderType && hasItems) {
            processButton.textContent = 'Select Order Type';
        } else if (!hasItems) {
            processButton.textContent = 'Add Items to Order';
        } else if (!hasValidPayment) {
            processButton.textContent = 'Complete Payment';
        } else {
            processButton.textContent = 'Complete Payment';
        }
    }

    isPaymentValid() {
        const total = this.currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const cashReceived = parseFloat(document.getElementById('cashReceived')?.value) || 0;
        return cashReceived >= total && total > 0;
    }

    calculateChange() {
        if (this.isProcessing) return;

        const total = this.currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const cashInput = document.getElementById('cashReceived');
        const cashReceived = parseFloat(cashInput?.value) || 0;
        const change = cashReceived - total;
        
        const changeElement = document.getElementById('changeAmount');
        const statusElement = document.getElementById('changeStatus');
        const processButton = document.getElementById('processOrder');

        if (!changeElement || !statusElement || !processButton) return;

        if (total === 0) {
            changeElement.textContent = '₱0.00';
            changeElement.className = 'text-lg font-bold text-green-600';
            statusElement.textContent = '';
            statusElement.className = 'text-xs text-center py-1 px-2 rounded-full bg-gray-100 text-gray-600';
            this.updateProcessButton();
            return;
        }

        if (cashReceived === 0) {
            changeElement.textContent = '₱0.00';
            changeElement.className = 'text-lg font-bold text-gray-600';
            statusElement.textContent = 'Enter cash amount received';
            statusElement.className = 'text-xs text-center py-1 px-2 rounded-full bg-yellow-100 text-yellow-800';
        } else if (change < 0) {
            changeElement.textContent = `₱${Math.abs(change).toFixed(2)}`;
            changeElement.className = 'text-lg font-bold text-red-600';
            statusElement.textContent = `Need ₱${Math.abs(change).toFixed(2)} more`;
            statusElement.className = 'text-xs text-center py-1 px-2 rounded-full bg-red-100 text-red-800';
        } else if (change === 0) {
            changeElement.textContent = '₱0.00';
            changeElement.className = 'text-lg font-bold text-green-600';
            statusElement.textContent = 'Exact amount - No change';
            statusElement.className = 'text-xs text-center py-1 px-2 rounded-full bg-green-100 text-green-800';
        } else {
            changeElement.textContent = `₱${change.toFixed(2)}`;
            changeElement.className = 'text-lg font-bold text-green-600';
            statusElement.textContent = `Give change: ₱${change.toFixed(2)}`;
            statusElement.className = 'text-xs text-center py-1 px-2 rounded-full bg-blue-100 text-blue-800';
        }

        this.updateProcessButton();
    }

    clearOrder() {
        if (this.isProcessing) return;
        
        // Reset everything to start fresh
        this.currentOrder = [];
        this.orderType = null;
        
        // Clear cash input
        const cashInput = document.getElementById('cashReceived');
        if (cashInput) cashInput.value = '';
        
        // Reset order type display
        const orderTypeDisplay = document.getElementById('orderTypeDisplay');
        if (orderTypeDisplay) {
            orderTypeDisplay.innerHTML = 'Please select order type';
            orderTypeDisplay.className = 'mt-2 text-center text-xs font-semibold text-gray-600';
        }
        
        // Reset order type buttons
        const dineInBtn = document.getElementById('dineInBtn');
        const takeOutBtn = document.getElementById('takeOutBtn');
        if (dineInBtn && takeOutBtn) {
            dineInBtn.classList.remove('bg-green-600', 'ring-2', 'ring-green-300');
            takeOutBtn.classList.remove('bg-blue-600', 'ring-2', 'ring-blue-300');
            dineInBtn.classList.add('bg-green-500');
            takeOutBtn.classList.add('bg-blue-500');
        }
        
        // Reset process button
        const processButton = document.getElementById('processOrder');
        if (processButton) {
            processButton.disabled = true;
            processButton.textContent = 'Add Items to Order';
        }
        
        // Update display
        this.updateOrderDisplay();
        
        console.log('Order cleared - ready for new order');
    }

    async processOrder() {
        if (this.isProcessing) return;
        
        if (this.currentOrder.length === 0) {
            alert('No items in order!');
            return;
        }

        if (!this.orderType) {
            alert('Please select order type (Dine In or Take Out)!');
            return;
        }

        const total = this.currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const cashInput = document.getElementById('cashReceived');
        const cashReceived = parseFloat(cashInput?.value) || 0;
        const change = cashReceived - total;

        // Validate payment
        if (cashReceived < total) {
            alert('Insufficient payment!');
            return;
        }

        // Set processing state
        this.isProcessing = true;
        
        // Show loading
        const processButton = document.getElementById('processOrder');
        const originalText = processButton.textContent;
        processButton.textContent = 'Processing...';
        processButton.disabled = true;

        // Disable other buttons during processing
        const clearButton = document.getElementById('clearOrder');
        const cashReceivedInput = document.getElementById('cashReceived');
        const dineInBtn = document.getElementById('dineInBtn');
        const takeOutBtn = document.getElementById('takeOutBtn');
        
        if (clearButton) clearButton.disabled = true;
        if (cashReceivedInput) cashReceivedInput.disabled = true;
        if (dineInBtn) dineInBtn.disabled = true;
        if (takeOutBtn) takeOutBtn.disabled = true;

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
            
            const response = await fetch('/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify({
                    items: this.currentOrder,
                    total: total,
                    cash_received: cashReceived,
                    change_amount: change,
                    order_type: this.orderType
                })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Show success and receipt
                this.showReceipt(result.order);
                
                // IMPORTANT: Clear order AFTER showing receipt
                // This ensures the system is ready for the next order
                setTimeout(() => {
                    this.clearOrder();
                }, 100);
                
            } else {
                throw new Error(result.message || 'Failed to process order');
            }
        } catch (error) {
            console.error('Error processing order:', error);
            alert('Error processing order: ' + error.message);
        } finally {
            // Reset processing state
            this.isProcessing = false;
            
            // Restore button states
            processButton.textContent = originalText;
            processButton.disabled = false;
            
            if (clearButton) clearButton.disabled = false;
            if (cashReceivedInput) cashReceivedInput.disabled = false;
            if (dineInBtn) dineInBtn.disabled = false;
            if (takeOutBtn) takeOutBtn.disabled = false;
            
            // Recalculate change
            this.calculateChange();
        }
    }

    showReceipt(order) {
        // Fix: Ensure numbers are properly converted
        const total = parseFloat(order.total) || 0;
        const cashReceived = parseFloat(order.cash_received) || 0;
        const changeAmount = parseFloat(order.change_amount) || 0;
        const orderType = order.order_type || 'dine_in';
        const orderTypeText = orderType === 'dine_in' ? 'Dine In' : 'Take Out';
        const orderTypeEmoji = orderType === 'dine_in' ? '' : '';

        const receiptContent = `
            <div class="receipt-font bg-white p-6 max-w-sm mx-auto border-2 border-gray-300" id="printable-receipt">
                <div class="text-center mb-4">
                    <h3 class="font-bold text-xl">Kuya Ben'z Restaurant</h3>
                    <p class="text-sm">Tugbok, Davao City</p>
                    <p class="text-sm">Tel: (082) 123-4567</p>
                </div>
                
                <div class="border-t border-b border-gray-300 py-2 mb-2">
                    <p class="text-sm"><strong>Order #:</strong> ${order.order_id}</p>
                    <p class="text-sm"><strong>Date:</strong> ${new Date(order.created_at).toLocaleString()}</p>
                    <p class="text-sm"><strong>Cashier:</strong> ${order.cashier}</p>
                    <p class="text-sm"><strong>Type:</strong> ${orderTypeEmoji} ${orderTypeText}</p>
                </div>
                
                <div class="mb-4">
                    ${order.items ? order.items.map(item => {
                        const itemTotal = (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0);
                        return `
                            <div class="flex justify-between text-sm mb-1">
                                <span>${item.menu_item?.name || 'Unknown'} x${item.quantity}</span>
                                <span>₱${itemTotal.toFixed(2)}</span>
                            </div>
                        `;
                    }).join('') : ''}
                </div>
                
                <div class="border-t border-gray-300 pt-2">
                    <div class="flex justify-between font-bold text-lg">
                        <span>TOTAL:</span>
                        <span>₱${total.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between text-sm mt-1">
                        <span>Cash Received:</span>
                        <span>₱${cashReceived.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between text-sm font-semibold ${changeAmount > 0 ? 'text-blue-600' : ''}">
                        <span>Change:</span>
                        <span>₱${changeAmount.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between text-sm mt-1">
                        <span>Payment Method:</span>
                        <span>Cash</span>
                    </div>
                </div>
                
                <div class="text-center mt-4 text-sm border-t border-gray-300 pt-4">
                    ${changeAmount > 0 ? 
                        `<p class="font-semibold text-blue-600 mb-2"> Give Change: ₱${changeAmount.toFixed(2)}</p>` : 
                        '<p class="text-green-600 mb-2"> Exact Payment Received</p>'
                    }
                    ${orderType === 'take_out' ? 
                        '<p class="font-semibold text-orange-600 mb-2"> Take Out - Ready in 15-20 minutes</p>' : 
                        '<p class="font-semibold text-green-600 mb-2"> Enjoy your meal!</p>'
                    }
                    <p class="font-semibold">Thank you for dining with us!</p>
                    <p>Please come again!</p>
                </div>
            </div>
        `;
        
        // Remove any existing receipt modal first
        const existingModal = document.querySelector('.receipt-modal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Create modal for receipt
        const modal = document.createElement('div');
        modal.className = 'receipt-modal fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-semibold">Order Receipt</h3>
                    <button onclick="this.closest('.receipt-modal').remove()" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
                </div>
                ${receiptContent}
                <div class="mt-4 text-center space-x-2">
                    <button onclick="cashierPOS.printReceipt()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded no-print">
                         Print Receipt
                    </button>
                    <button onclick="cashierPOS.closeReceiptAndReset()" class="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded no-print">
                        New Order
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    closeReceiptAndReset() {
        // Close receipt modal
        const modal = document.querySelector('.receipt-modal');
        if (modal) {
            modal.remove();
        }
        
        // Reset for new order
        this.clearOrder();
    }

    printReceipt() {
        const receiptElement = document.getElementById('printable-receipt');
        if (!receiptElement) {
            alert('Receipt not found!');
            return;
        }

        // Create a new window for printing
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Receipt - Kuya Ben'z Restaurant</title>
                <style>
                    body { 
                        font-family: 'Courier New', monospace; 
                        margin: 0; 
                        padding: 20px;
                        font-size: 14px;
                    }
                    .receipt { 
                        max-width: 300px; 
                        margin: 0 auto;
                    }
                    .text-center { text-align: center; }
                    .font-bold { font-weight: bold; }
                    .text-sm { font-size: 12px; }
                    .text-xl { font-size: 18px; }
                    .border-t { border-top: 1px solid #000; }
                    .border-b { border-bottom: 1px solid #000; }
                    .mb-1 { margin-bottom: 4px; }
                    .mb-2 { margin-bottom: 8px; }
                    .mb-4 { margin-bottom: 16px; }
                    .mt-1 { margin-top: 4px; }
                    .mt-4 { margin-top: 16px; }
                    .pt-2 { padding-top: 8px; }
                    .pt-4 { padding-top: 16px; }
                    .py-2 { padding-top: 8px; padding-bottom: 8px; }
                    .flex { display: flex; }
                    .justify-between { justify-content: space-between; }
                </style>
            </head>
            <body>
                ${receiptElement.outerHTML}
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() {
                            window.close();
                        }, 500);
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    }
}

// Initialize POS system
const cashierPOS = new CashierPOS();

// Global functions for HTML onclick
function addToOrder(itemId) {
    cashierPOS.addToOrder(itemId);
}

function calculateChange() {
    cashierPOS.calculateChange();
}

function clearOrder() {
    cashierPOS.clearOrder();
}

function processOrder() {
    cashierPOS.processOrder();
}