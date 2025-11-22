<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Order;
use App\Models\MenuItem;
use App\Models\InventoryItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function dashboard()
    {
        return view('admin.dashboard');
    }

    public function createAccount(Request $request)
    {
        $request->validate([
            'username' => 'required|unique:users',
            'password' => 'required|min:6',
            'role' => 'required|in:admin,cashier'
        ]);

        User::create([
            'username' => $request->username,
            'password' => Hash::make($request->password),
            'role' => $request->role
        ]);

        return response()->json(['success' => true, 'message' => 'Account created successfully']);
    }

    public function getAccounts()
    {
        $accounts = User::select('id', 'username', 'role', 'created_at')->get();
        return response()->json($accounts);
    }

    public function deleteAccount($id)
    {
        // Prevent deleting yourself
        if ($id == auth()->id()) {
            return response()->json(['success' => false, 'message' => 'Cannot delete your own account'], 400);
        }

        User::destroy($id);
        return response()->json(['success' => true, 'message' => 'Account deleted successfully']);
    }

    public function getSalesData(Request $request)
{
    try {
        // Get date from request or use today
        $date = $request->get('date', now()->format('Y-m-d'));
        
        // Get orders for the selected date
        $todayOrders = Order::whereDate('created_at', $date)
            ->withCount('items')
            ->get();
            
        $todaySales = $todayOrders->sum('total');
        $totalOrders = $todayOrders->count();

        // Get recent orders for the table
        $recentOrders = Order::withCount('items')
            ->whereDate('created_at', $date)
            ->latest()
            ->get()
            ->map(function($order) {
                return [
                    'id' => $order->id,
                    'order_id' => $order->order_id,
                    'total' => (float) $order->total,
                    'cashier' => $order->cashier,
                    'order_type' => $order->order_type,
                    'created_at' => $order->created_at->toDateTimeString(),
                    'items_count' => $order->items_count
                ];
            });

        \Log::info('Sales data fetched', [
            'date' => $date,
            'today_sales' => $todaySales,
            'total_orders' => $totalOrders,
            'recent_orders_count' => $recentOrders->count()
        ]);

        return response()->json([
            'todaySales' => $todaySales,
            'totalOrders' => $totalOrders,
            'recentOrders' => $recentOrders
        ]);

    } catch (\Exception $e) {
        \Log::error('Error fetching sales data: ' . $e->getMessage());
        
        return response()->json([
            'todaySales' => 0,
            'totalOrders' => 0,
            'recentOrders' => [],
            'error' => $e->getMessage()
        ], 500);
    }
}
}