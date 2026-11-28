<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->char('public_id', 26)->nullable()->unique()->after('id');
            $table->string('locale', 5)->default('en')->after('email');
            $table->enum('status', ['active', 'suspended'])->default('active')->after('locale');
            $table->string('avatar_path')->nullable()->after('status');
            $table->timestamp('last_login_at')->nullable()->after('avatar_path');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['public_id', 'locale', 'status', 'avatar_path', 'last_login_at']);
        });
    }
};
