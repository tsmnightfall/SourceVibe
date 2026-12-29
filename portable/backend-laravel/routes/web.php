<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => 'SourceVibe Laravel API',
        'api' => '/api',
        'health' => '/up',
    ]);
});
