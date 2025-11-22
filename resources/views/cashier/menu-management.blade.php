<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Menu Management - Kuya Ben'z Restaurant</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="h-full bg-orange-50">
    <nav class="bg-orange-800 text-white p-4">
        <div class="flex justify-between items-center">
            <h1 class="text-xl font-bold">Kuya Ben'z Restaurant - Menu Management</h1>
            <div class="flex items-center space-x-4">
                <a href="{{ route('cashier.pos') }}" class="bg-orange-600 hover:bg-orange-700 px-3 py-1 rounded text-sm">← Back to POS</a>
                <span class="text-orange-200">{{ auth()->user()->username }}</span>
                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit" class="bg-orange-600 hover:bg-orange-700 px-3 py-1 rounded text-sm">Logout</button>
                </form>
            </div>
        </div>
    </nav>

    <div class="p-6">
        <!-- Simple Form Without JavaScript -->
        <div class="bg-white rounded-lg shadow p-6 mb-6">
            <h2 class="text-2xl font-bold text-gray-900 mb-4">Add New Menu Item</h2>
            
            <form method="POST" action="{{ route('menu-items.store') }}" enctype="multipart/form-data">
                @csrf
                
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label for="name" class="block text-sm font-medium text-gray-700">Item Name *</label>
                        <input type="text" name="name" id="name" required 
                               class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                    </div>
                    <div>
                        <label for="price" class="block text-sm font-medium text-gray-700">Price (₱) *</label>
                        <input type="number" name="price" id="price" step="0.01" required 
                               class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                    </div>
                    <div>
                        <label for="category" class="block text-sm font-medium text-gray-700">Category *</label>
                        <select name="category" id="category" required 
                                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                            <option value="Rice Toppings">Rice Toppings</option>
                            <option value="Silog">Silog</option>
                            <option value="Soup">Soup</option>
                            <option value="Drinks">Drinks</option>
                            <option value="SeaFood">Sea Food</option>
                            <option value="Desserts">Desserts</option>
                        </select>
                    </div>
                    <div>
                        <label for="available" class="block text-sm font-medium text-gray-700">Available</label>
                        <select name="available" id="available" 
                                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                            <option value="1">Yes</option>
                            <option value="0">No</option>
                        </select>
                    </div>
                    <div class="md:col-span-2">
                        <label for="image" class="block text-sm font-medium text-gray-700">Food Image</label>
                        <input type="file" name="image" id="image" accept="image/*" 
                               class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                        <p class="text-xs text-gray-500 mt-1">Recommended: 400x300px JPG or PNG (max 2MB)</p>
                    </div>
                    <div class="md:col-span-2">
                        <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
                        <textarea name="description" id="description" rows="2" 
                                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" 
                                  placeholder="Brief description of the food item"></textarea>
                    </div>
                    <div class="md:col-span-4">
                        <button type="submit" 
                                class="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold">
                            Add Menu Item
                        </button>
                    </div>
                </div>
            </form>

            <!-- Display Messages -->
            @if(session('success'))
                <div class="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
                    {{ session('success') }}
                </div>
            @endif

            @if($errors->any())
                <div class="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                    <ul class="list-disc list-inside">
                        @foreach($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif
        </div>

        <!-- Menu Items List -->
        <div class="bg-white rounded-lg shadow">
            <div class="p-6">
                <h2 class="text-2xl font-bold text-gray-900 mb-4">Menu Items</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    @foreach($menuItems as $item)
                    <div class="border rounded-lg p-4 hover:shadow-lg transition duration-200 {{ !$item->available ? 'bg-gray-50 opacity-75' : '' }}">
                        @if($item->image)
                            <img src="{{ asset('storage/' . $item->image) }}" alt="{{ $item->name }}" 
                                 class="w-full h-40 object-cover rounded-md mb-3 {{ !$item->available ? 'grayscale' : '' }}">
                        @else
                            <div class="w-full h-40 bg-gray-200 rounded-md mb-3 flex items-center justify-center {{ !$item->available ? 'grayscale' : '' }}">
                                <span class="text-gray-500">No Image</span>
                            </div>
                        @endif
                        
                        <h4 class="font-semibold text-lg mb-1 {{ !$item->available ? 'text-gray-500' : '' }}">{{ $item->name }}</h4>
                        
                        @if($item->description)
                            <p class="text-gray-600 text-sm mb-2 {{ !$item->available ? 'text-gray-400' : '' }}">{{ $item->description }}</p>
                        @endif
                        
                        <p class="text-gray-600 text-sm mb-1 {{ !$item->available ? 'text-gray-400' : '' }}">{{ $item->category }}</p>
                        <p class="text-lg font-bold {{ $item->available ? 'text-orange-600' : 'text-gray-400' }} mb-2">₱{{ number_format($item->price, 2) }}</p>
                        
                        <p class="text-sm mb-3 {{ $item->available ? 'text-green-600' : 'text-red-600' }} font-semibold">
                            {{ $item->available ? 'Available' : 'Unavailable' }}
                        </p>
                        
                        <div class="flex space-x-2">
                            <form method="POST" action="{{ route('menu-items.toggle', $item->id) }}" class="flex-1">
                                @csrf
                                <button type="submit" 
                                        class="w-full text-sm px-3 py-2 rounded font-semibold transition duration-200 {{ $item->available ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' : 'bg-green-100 text-green-800 hover:bg-green-200' }}">
                                    {{ $item->available ? 'Make Unavailable' : 'Make Available' }}
                                </button>
                            </form>
                            
                            <form method="POST" action="{{ route('menu-items.destroy', $item->id) }}" class="flex-1" 
                                  onsubmit="return confirm('Are you sure you want to delete this menu item?')">
                                @csrf
                                @method('DELETE')
                                <button type="submit" 
                                        class="w-full text-sm px-3 py-2 bg-red-100 text-red-800 rounded font-semibold hover:bg-red-200 transition duration-200">
                                    Delete
                                </button>
                            </form>
                        </div>
                    </div>
                    @endforeach
                </div>
            </div>
        </div>
    </div>
</body>
</html>