<?php

namespace App\Http\Controllers;

use App\Models\MenuItem;
use Illuminate\Http\Request;

class CashierController extends Controller
{
    public function pos()
    {
        // Show ALL menu items in POS (both available and unavailable)
        $menuItems = MenuItem::all();
        return view('cashier.pos', compact('menuItems'));
    }

    public function menuManagement()
    {
        // Show all items in menu management (both available and unavailable)
        $menuItems = MenuItem::all();
        return view('cashier.menu-management', compact('menuItems'));
    }
}