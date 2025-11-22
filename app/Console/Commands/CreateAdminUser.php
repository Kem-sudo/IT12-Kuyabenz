<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateAdminUser extends Command
{
    protected $signature = 'user:create-admin';
    protected $description = 'Create a default admin user';

    public function handle()
    {
        // Check if admin already exists
        if (User::where('username', 'admin')->exists()) {
            $this->info('Admin user already exists!');
            return;
        }

        User::create([
            'username' => 'admin',
            'password' => Hash::make('admin123'),
            'role' => 'admin'
        ]);

        $this->info('Default admin user created successfully!');
        $this->info('Username: admin');
        $this->info('Password: admin123');
    }
}