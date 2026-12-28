<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'name' => 'FlipPlay API',
    'message' => 'Frontend berjalan terpisah di folder frontend.',
    'api' => '/api',
]));
