<?php

namespace App\Http\Controllers;

use App\Models\MenuItem;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class MenuController extends Controller
{
    public function store(Request $request)
    {
        // Log the request for debugging
        \Log::info('Menu store request received', [
            'data' => $request->all(),
            'has_file' => $request->hasFile('image')
        ]);

        // Validate the request
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'category' => 'required|string|max:255',
            'available' => 'sometimes|boolean',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'description' => 'nullable|string|max:500'
        ]);

        try {
            // Handle image upload
            $imagePath = null;
            if ($request->hasFile('image')) {
                $imagePath = $request->file('image')->store('menu-images', 'public');
                \Log::info('Image stored at: ' . $imagePath);
            }

            // Create menu item
            $menuItem = MenuItem::create([
                'name' => $validated['name'],
                'price' => $validated['price'],
                'category' => $validated['category'],
                'available' => $request->boolean('available'),
                'image' => $imagePath,
                'description' => $validated['description'] ?? null
            ]);

            \Log::info('Menu item created successfully', ['id' => $menuItem->id]);

            return redirect()->route('cashier.menu-management')
                ->with('success', 'Menu item "' . $menuItem->name . '" created successfully!');

        } catch (\Exception $e) {
            \Log::error('Error creating menu item: ' . $e->getMessage());

            return redirect()->route('cashier.menu-management')
                ->withErrors(['error' => 'Failed to create menu item: ' . $e->getMessage()]);
        }
    }

    public function toggleAvailability($id)
    {
        try {
            $menuItem = MenuItem::findOrFail($id);
            $menuItem->update(['available' => !$menuItem->available]);
            
            $status = $menuItem->available ? 'enabled' : 'disabled';
            
            return redirect()->route('cashier.menu-management')
                ->with('success', 'Menu item "' . $menuItem->name . '" has been ' . $status . '!');
                
        } catch (\Exception $e) {
            \Log::error('Error toggling menu availability: ' . $e->getMessage());
            
            return redirect()->route('cashier.menu-management')
                ->withErrors(['error' => 'Failed to update menu item availability']);
        }
    }

    public function destroy($id)
{
    try {
        $menuItem = MenuItem::findOrFail($id);
        $itemName = $menuItem->name;
        
        // Delete image if exists
        if ($menuItem->image) {
            Storage::disk('public')->delete($menuItem->image);
        }
        
        // This will now work with CASCADE delete
        $menuItem->delete();
        
        \Log::info('Menu item deleted successfully', ['id' => $id]);
        
        return redirect()->route('cashier.menu-management')
            ->with('success', 'Menu item "' . $itemName . '" deleted successfully!');
            
    } catch (\Exception $e) {
        \Log::error('Error deleting menu item: ' . $e->getMessage());
        \Log::error('Error details: ', ['exception' => $e]);
        
        return redirect()->route('cashier.menu-management')
            ->withErrors(['error' => 'Failed to delete menu item: ' . $e->getMessage()]);
    }
}
}