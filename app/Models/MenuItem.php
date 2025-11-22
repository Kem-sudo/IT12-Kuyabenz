<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MenuItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'price',
        'image',
        'description',
        'category',
        'available'
    ];

    protected $casts = [
        'available' => 'boolean',
        'price' => 'decimal:2'
    ];
}