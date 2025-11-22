<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard - Kuya Ben'z Restaurant</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <meta name="csrf-token" content="{{ csrf_token() }}">
</head>
<body class="h-full bg-orange-50">
    <nav class="bg-orange-800 text-white p-4">
        <div class="flex justify-between items-center">
            <h1 class="text-xl font-bold">Admin Dashboard - Kuya Ben'z Restaurant</h1>
            <div class="flex items-center space-x-4">
                <span class="text-orange-200">{{ auth()->user()->username }}</span>
                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit" class="bg-orange-600 hover:bg-orange-700 px-3 py-1 rounded text-sm">Logout</button>
                </form>
            </div>
        </div>
    </nav>
    
    <div class="flex">
        <aside class="w-64 bg-white shadow-md min-h-screen">
            <nav class="mt-4">
                <button class="admin-nav-btn w-full text-left px-4 py-3 hover:bg-orange-50 border-l-4 border-transparent hover:border-orange-500" data-section="accounts"> 👥 Manage Accounts </button>
                <button class="admin-nav-btn w-full text-left px-4 py-3 hover:bg-orange-50 border-l-4 border-transparent hover:border-orange-500" data-section="inventory"> 📦 Inventory </button>
                <button class="admin-nav-btn w-full text-left px-4 py-3 hover:bg-orange-50 border-l-4 border-transparent hover:border-orange-500" data-section="reports"> 📊 Sales Reports </button>
            </nav>
        </aside>
        
        <main class="flex-1 p-6" id="adminContent">
            <div class="text-center text-gray-500 mt-8">
                <p>Select a section from the sidebar to get started</p>
            </div>
        </main>
    </div>

    <script src="{{ asset('js/admin.js') }}"></script>
</body>
</html>