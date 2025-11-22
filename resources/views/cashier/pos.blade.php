<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cashier POS - Kuya Ben'z Restaurant</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <style>
        .receipt-font {
            font-family: 'Courier New', monospace;
            font-size: 14px;
        }
        
        @media print {
            .no-print {
                display: none !important;
            }
            body * {
                visibility: hidden;
            }
            #printable-receipt, #printable-receipt * {
                visibility: visible;
            }
            #printable-receipt {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
            }
        }

        /* Custom scrollbar for order items */
        .order-items-container {
            max-height: 300px;
            overflow-y: auto;
        }
        
        .order-items-container::-webkit-scrollbar {
            width: 6px;
        }
        
        .order-items-container::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 3px;
        }
        
        .order-items-container::-webkit-scrollbar-thumb {
            background: #c1c1c1;
            border-radius: 3px;
        }
        
        .order-items-container::-webkit-scrollbar-thumb:hover {
            background: #a8a8a8;
        }
    </style>
</head>
<body class="h-full bg-orange-50">
    <nav class="bg-orange-800 text-white p-4">
        <div class="flex justify-between items-center">
            <h1 class="text-xl font-bold">Kuya Ben'z Restaurant - POS</h1>
            <div class="flex items-center space-x-4">
                <a href="{{ route('cashier.menu-management') }}" class="bg-orange-600 hover:bg-orange-700 px-3 py-1 rounded text-sm"> Menu Management</a>
                <span class="text-orange-200">{{ auth()->user()->username }}</span>
                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit" class="bg-orange-600 hover:bg-orange-700 px-3 py-1 rounded text-sm">Logout</button>
                </form>
            </div>
        </div>
    </nav>

    <div class="flex h-screen">
        <!-- Menu Items - More space on larger screens -->
        <div class="flex-1 p-4 overflow-y-auto">
            <h2 class="text-xl font-semibold mb-4">Menu</h2>
            <!-- In the menu items section of pos.blade.php -->
<!-- In the menu items section of pos.blade.php -->
<div id="menuItems" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
    @foreach($menuItems as $item)
    <div class="border rounded-lg p-3 transition duration-200 {{ $item->available ? 'cursor-pointer hover:bg-orange-50 hover:shadow-md' : 'bg-gray-50 opacity-60 cursor-not-allowed' }}" 
         @if($item->available) onclick="addToOrder({{ $item->id }})" @endif
         data-menu-item="true"
         data-id="{{ $item->id }}"
         data-name="{{ $item->name }}"
         data-price="{{ $item->price }}"
         data-category="{{ $item->category }}"
         data-available="{{ $item->available ? 'true' : 'false' }}">
        @if($item->image)
        <img src="{{ asset('storage/' . $item->image) }}" alt="{{ $item->name }}" class="w-full h-24 object-cover rounded-md mb-2 {{ !$item->available ? 'grayscale' : '' }}">
        @else
        <div class="w-full h-24 bg-gray-200 rounded-md mb-2 flex items-center justify-center {{ !$item->available ? 'grayscale' : '' }}">
            <span class="text-gray-500 text-sm">No Image</span>
        </div>
        @endif
        <h4 class="font-semibold text-sm leading-tight mb-1 {{ !$item->available ? 'text-gray-500' : '' }}">{{ $item->name }}</h4>
        <p class="text-gray-600 text-xs">{{ $item->category }}</p>
        <p class="text-lg font-bold {{ $item->available ? 'text-orange-600' : 'text-gray-400' }}">₱{{ number_format($item->price, 2) }}</p>
        <p class="text-xs {{ $item->available ? 'text-green-600' : 'text-red-600' }} font-semibold">
            {{ $item->available ? 'Available' : 'Unavailable' }}
        </p>
        @if(!$item->available)
        <div class="mt-1 text-xs text-red-600 font-semibold text-center">
            Currently Unavailable
        </div>
        @endif
    </div>
    @endforeach
</div>
        </div>
        
        <!-- Order Summary - Reduced width for better balance -->
        <div class="w-80 2xl:w-96 bg-white shadow-lg p-4 border-l border-gray-200 flex flex-col">
            <h2 class="text-xl font-semibold mb-4">Current Order</h2>
            
            <!-- Order Type Selection -->
            <div class="mb-4 p-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                <div class="flex items-center mb-2">
                    <h3 class="text-md font-semibold text-green-800">Order Type</h3>
                </div>
                <div class="grid grid-cols-2 gap-2">
                    <button id="dineInBtn" class="order-type-btn bg-green-500 text-white py-2 px-3 rounded text-sm font-semibold transition duration-200" data-type="dine_in">
                         Dine In
                    </button>
                    <button id="takeOutBtn" class="order-type-btn bg-blue-500 text-white py-2 px-3 rounded text-sm font-semibold transition duration-200" data-type="take_out">
                         Take Out
                    </button>
                </div>
                <div id="orderTypeDisplay" class="mt-2 text-center text-xs font-semibold text-green-700">
                    Please select order type
                </div>
            </div>

            <!-- Order Items with better scrolling -->
            <div class="order-items-container flex-1 mb-4">
                <div id="orderItems" class="space-y-2">
                    <div class="text-center py-8 text-gray-500">
                        <p>No items in order</p>
                        <p class="text-sm">Click menu items to add them</p>
                    </div>
                </div>
            </div>

            <div class="border-t border-gray-200 pt-4 space-y-4">
                <!-- Order Summary -->
                <div class="space-y-2">
                    <div class="flex justify-between text-base font-semibold">
                        <span>Subtotal:</span>
                        <span id="orderSubtotal">₱0.00</span>
                    </div>
                    <div class="flex justify-between text-lg font-bold text-orange-600 border-t border-gray-200 pt-2">
                        <span>TOTAL:</span>
                        <span id="orderTotal">₱0.00</span>
                    </div>
                </div>
                
                <!-- Payment Section -->
                <div class="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                    <div class="flex items-center mb-2">
                        <div class="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center mr-2">
                            <span class="text-white text-xs font-bold">₱</span>
                        </div>
                        <h3 class="text-md font-semibold text-blue-800">Payment</h3>
                    </div>
                    <div class="space-y-2">
                        <div>
                            <label for="cashReceived" class="block text-sm font-medium text-gray-700 mb-1">Amount Received</label>
                            <div class="relative">
                                <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold text-sm">₱</span>
                                <input type="number" id="cashReceived" step="0.01" min="0" 
                                       class="w-full pl-6 pr-3 py-2 border border-gray-300 rounded text-lg font-semibold focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                                       placeholder="0.00">
                            </div>
                        </div>
                        <div class="bg-white rounded p-2 border border-gray-200">
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-xs font-medium text-gray-600">Change Due:</span>
                                <span id="changeAmount" class="text-lg font-bold text-green-600">₱0.00</span>
                            </div>
                            <div id="changeStatus" class="text-xs text-center py-1 px-2 rounded-full bg-gray-100 text-gray-600"></div>
                        </div>
                    </div>
                </div>
                
                <!-- Action Buttons -->
                <div class="space-y-2">
                    <button id="clearOrder" class="w-full bg-gray-500 hover:bg-gray-600 text-white py-2 rounded text-sm transition duration-200">
                        Clear Order
                    </button>
                    <button id="processOrder" class="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 rounded text-sm font-semibold transition duration-200" disabled>
                        Complete Payment
                    </button>
                </div>
            </div>
        </div>
    </div>

    <script src="{{ asset('js/cashier.js') }}"></script>
</body>
</html>