<?php

use App\Http\Controllers\MenuController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    // Public API routes for authenticated users
    Route::get('/menu-items', [MenuController::class, 'index']);
    Route::get('/inventory', [InventoryController::class, 'index']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    
    // Admin-only API routes
    Route::middleware(['admin'])->group(function () {
        Route::get('/admin/accounts', [AdminController::class, 'getAccounts']);
        Route::get('/admin/sales-data', [AdminController::class, 'getSalesData']);
    });
});