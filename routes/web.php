<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\CashierController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\OrderController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('login');
});

// Authentication Routes
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Admin Routes
Route::middleware(['auth', 'admin'])->group(function () {
    Route::get('/admin/dashboard', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    Route::post('/admin/accounts', [AdminController::class, 'createAccount'])->name('admin.accounts.create');
    Route::get('/admin/accounts', [AdminController::class, 'getAccounts'])->name('admin.accounts.list');
    Route::delete('/admin/accounts/{id}', [AdminController::class, 'deleteAccount'])->name('admin.accounts.delete');
    Route::get('/admin/sales-data', [AdminController::class, 'getSalesData'])->name('admin.sales.data');
});

// Cashier Routes
Route::middleware(['auth'])->group(function () {
    Route::get('/cashier/pos', [CashierController::class, 'pos'])->name('cashier.pos');
    Route::get('/cashier/menu-management', [CashierController::class, 'menuManagement'])->name('cashier.menu-management');
    
    // Menu management routes - Regular form submissions
    Route::post('/menu-items', [MenuController::class, 'store'])->name('menu-items.store');
    Route::post('/menu-items/{id}/toggle', [MenuController::class, 'toggleAvailability'])->name('menu-items.toggle');
    Route::delete('/menu-items/{id}', [MenuController::class, 'destroy'])->name('menu-items.destroy');
    
    // Inventory routes
    Route::get('/inventory', [InventoryController::class, 'index'])->name('inventory.index');
    Route::post('/inventory', [InventoryController::class, 'store'])->name('inventory.store');
    Route::delete('/inventory/{id}', [InventoryController::class, 'destroy'])->name('inventory.destroy');
    
    // Order routes
    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::post('/orders', [OrderController::class, 'store'])->name('orders.store');
});