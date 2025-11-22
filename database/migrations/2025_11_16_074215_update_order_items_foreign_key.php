<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        // Drop the existing foreign key constraint
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropForeign(['menu_item_id']);
        });

        // Add the foreign key with CASCADE delete
        Schema::table('order_items', function (Blueprint $table) {
            $table->foreign('menu_item_id')
                  ->references('id')
                  ->on('menu_items')
                  ->onDelete('cascade');
        });
    }

    public function down()
    {
        // Revert back to RESTRICT
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropForeign(['menu_item_id']);
        });

        Schema::table('order_items', function (Blueprint $table) {
            $table->foreign('menu_item_id')
                  ->references('id')
                  ->on('menu_items');
        });
    }
};