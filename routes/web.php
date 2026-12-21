<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'welcome')->name('home');
Route::view('/login', 'welcome')->name('login');
Route::view('/register', 'welcome')->name('register');
Route::view('/creator', 'welcome')->name('creator.studio');
