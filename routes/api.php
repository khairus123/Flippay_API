<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CreatorMediaController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\UserMediaController;
use Illuminate\Support\Facades\Route;


Route::get('media', [MediaController::class, 'index']);
Route::get('media/{media}', [MediaController::class, 'show']);

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::middleware('auth:api')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

Route::middleware('auth:api')->prefix('favorites')->group(function () {
    Route::get('/', [FavoriteController::class, 'index']);
    Route::post('/{media}', [FavoriteController::class, 'store']);
    Route::delete('/{media}', [FavoriteController::class, 'destroy']);
});

Route::prefix('creator')->middleware(['auth:api', 'role:creator'])->group(function () {
    Route::apiResource('media', CreatorMediaController::class)->parameters(['media' => 'media']);
});

Route::get('users', [UserController::class, 'index']);
Route::post('users', [UserController::class, 'store']);
Route::get('users/{user}', [UserController::class, 'show']);
Route::get('users/{user}/media', [UserMediaController::class, 'index']);
Route::post('users/{user}/media/{media}', [UserMediaController::class, 'store']);
Route::delete('users/{user}/media/{media}', [UserMediaController::class, 'destroy']);
