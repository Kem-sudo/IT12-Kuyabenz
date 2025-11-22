<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InventoryItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'quantity',
        'unit'
    ];

    protected $casts = [
        'quantity' => 'integer'
    ];

    // Helper method to check if low stock
    public function getIsLowStockAttribute()
    {
        return $this->quantity <= 5; // Low stock threshold
    }

    // Helper method to get menu item
    public function getMenuItemAttribute()
    {
        // Try to find matching menu item by name
        return \App\Models\MenuItem::where('name', $this->name)->first();
    }
}