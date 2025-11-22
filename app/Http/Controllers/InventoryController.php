<?php

namespace App\Http\Controllers;

use App\Models\InventoryItem;
use App\Models\MenuItem;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    public function index()
    {
        $inventory = InventoryItem::all();
        $menuItems = MenuItem::all();
        return response()->json([
            'inventory' => $inventory,
            'menuItems' => $menuItems
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'menu_item_id' => 'required|exists:menu_items,id',
            'quantity' => 'required|integer|min:0'
        ]);

        // Get the menu item details
        $menuItem = MenuItem::findOrFail($request->menu_item_id);

        // Check if inventory item already exists for this menu item
        $existingInventory = InventoryItem::where('name', $menuItem->name)->first();

        if ($existingInventory) {
            // Update existing inventory
            $existingInventory->increment('quantity', $request->quantity);
            $inventoryItem = $existingInventory;
        } else {
            // Create new inventory item
            $inventoryItem = InventoryItem::create([
                'name' => $menuItem->name,
                'quantity' => $request->quantity,
                'unit' => 'portions'
            ]);
        }

        return response()->json($inventoryItem, 201);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'quantity' => 'required|integer|min:0'
        ]);

        $inventoryItem = InventoryItem::findOrFail($id);
        $inventoryItem->update([
            'quantity' => $request->quantity
        ]);

        return response()->json($inventoryItem);
    }

    public function destroy($id)
    {
        InventoryItem::destroy($id);
        return response()->json(['success' => true, 'message' => 'Inventory item deleted successfully']);
    }
}