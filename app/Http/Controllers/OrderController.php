<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function index()
    {
        return Order::with('items.menuItem')->latest()->get();
    }

    public function store(Request $request)
{
    \Log::info('Order store request:', $request->all());

    $request->validate([
        'items' => 'required|array',
        'total' => 'required|numeric|min:0',
        'cash_received' => 'required|numeric|min:0',
        'change_amount' => 'required|numeric',
        'order_type' => 'required|in:dine_in,take_out'
    ]);

    try {
        // Check inventory before processing order
        foreach ($request->items as $item) {
            $inventoryItem = InventoryItem::where('name', $item['name'])->first();
            
            if (!$inventoryItem) {
                return response()->json([
                    'success' => false,
                    'message' => 'Item "' . $item['name'] . '" is not available in inventory.'
                ], 400);
            }

            if ($inventoryItem->quantity < $item['quantity']) {
                return response()->json([
                    'success' => false,
                    'message' => 'Insufficient inventory for "' . $item['name'] . '". Only ' . $inventoryItem->quantity . ' portions left.'
                ], 400);
            }
        }

        // Create the order
        $order = Order::create([
            'order_id' => 'ORD-' . Str::upper(Str::random(8)),
            'total' => (float) $request->total,
            'cash_received' => (float) $request->cash_received,
            'change_amount' => (float) $request->change_amount,
            'cashier' => auth()->user()->username,
            'status' => 'completed',
            'order_type' => $request->order_type
        ]);

        // Create order items and decrease inventory
        foreach ($request->items as $item) {
            OrderItem::create([
                'order_id' => $order->id,
                'menu_item_id' => (int) $item['id'],
                'quantity' => (int) $item['quantity'],
                'price' => (float) $item['price']
            ]);

            // Decrease inventory by item name
            $inventoryItem = InventoryItem::where('name', $item['name'])->first();
            $inventoryItem->decrement('quantity', $item['quantity']);
        }

        // Load the order with items for the receipt
        $order->load('items.menuItem');

        // Convert to array and ensure proper number formatting
        $orderData = $order->toArray();
        $orderData['total'] = (float) $orderData['total'];
        $orderData['cash_received'] = (float) $orderData['cash_received'];
        $orderData['change_amount'] = (float) $orderData['change_amount'];

        \Log::info('Order created successfully:', ['order_id' => $order->order_id]);

        return response()->json([
            'success' => true,
            'message' => 'Order processed successfully!',
            'order' => $orderData
        ]);

    } catch (\Exception $e) {
        \Log::error('Error creating order: ' . $e->getMessage());

        return response()->json([
            'success' => false,
            'message' => 'Failed to process order: ' . $e->getMessage()
        ], 500);
    }
}
}