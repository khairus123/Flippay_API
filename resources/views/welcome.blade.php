<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="api-base-url" content="{{ rtrim(config('app.url'), '/') }}/api">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>FlipPlay — temukan tontonanmu</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <div class="site-shell" data-page="{{ request()->is('creator') ? 'creator' : (request()->is('login') ? 'login' : (request()->is('register') ? 'register' : 'home')) }}">
        <header class="topbar">
            <a class="brand" href="/" aria-label="FlipPlay beranda"><span class="brand-mark">F</span>flipplay<span class="brand-period">.</span></a>
            <nav class="nav-actions" aria-label="Navigasi utama">
                <a class="nav-link" href="/#koleksi">Jelajahi</a>
                <a class="nav-link creator-link" href="/creator#studio" hidden>Creator Studio</a>
                <span class="account-name" data-account-name hidden></span>
                <a class="button button-quiet auth-link" href="/login#auth">Masuk</a>
                <a class="button button-primary auth-link" href="/register#auth">Daftar gratis</a>
                <button class="button button-quiet logout-button" type="button" hidden>Keluar</button>
            </nav>
        </header>

        <main>
            <section class="hero" data-home-only>
                <div class="hero-copy">
                    <p class="eyebrow"><span class="eyebrow-dot"></span> bioskop pilihan, di satu tempat</p>
                    <h1>Cerita hebat,<br><span>selalu dekat.</span></h1>
                    <p class="hero-description">Jelajahi pilihan film dan serial untuk menemani waktu santaimu.</p>
                    <a class="button button-primary hero-cta" href="#koleksi">Temukan tontonan <span aria-hidden="true">↘</span></a>
                </div>
                <div class="hero-art" aria-hidden="true">
                    <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
                    <div class="hero-disc"><span>F</span></div>
                    <span class="art-star star-one">✳</span><span class="art-star star-two">✳</span>
                    <span class="art-note">YOUR NEXT<br>FAVORITE</span>
                </div>
                <div class="hero-index"><span>01</span><span class="index-line"></span><span>FLIPPLAY PICKS</span></div>
            </section>

            <section class="catalog section-wrap" id="koleksi" data-home-only>
                <div class="section-heading">
                    <div><p class="eyebrow">PILIHAN HARI INI</p><h2>Jelajahi katalog</h2></div>
                    <label class="search-box"><span aria-hidden="true">⌕</span><input id="media-search" type="search" placeholder="Cari judul..." aria-label="Cari judul film"></label>
                </div>
                <div class="status-message" data-catalog-status role="status" hidden></div>
                <div class="media-grid" data-media-grid aria-live="polite"></div>
            </section>

            <section class="auth-section" id="auth" data-auth-only hidden>
                <div class="auth-aside"><span class="aside-kicker">SELAMAT DATANG DI FLIPPLAY</span><div class="aside-art"><span class="aside-ring"></span><span class="aside-f">F</span><span class="aside-caption">STORIES<br>MOVE US.</span></div><p>Setiap cerita punya tempatnya.<br>Temukan ceritamu di sini.</p></div>
                <div class="auth-panel">
                    <a class="back-link" href="/">← Kembali ke beranda</a>
                    <p class="eyebrow" data-auth-eyebrow>AKUN FLIPPLAY</p>
                    <h1 data-auth-title>Senang melihatmu.</h1>
                    <p class="auth-subtitle" data-auth-subtitle>Masuk untuk melanjutkan menjelajahi FlipPlay.</p>
                    <div class="form-alert" data-form-alert role="alert" hidden></div>
                    <form class="auth-form" data-auth-form novalidate>
                        <label class="form-field register-field" hidden><span>Nama lengkap</span><input name="name" autocomplete="name" placeholder="Nama kamu"><small data-error-for="name"></small></label>
                        <label class="form-field"><span>Email</span><input name="email" type="email" autocomplete="email" placeholder="nama@email.com" required><small data-error-for="email"></small></label>
                        <label class="form-field"><span>Kata sandi</span><input name="password" type="password" autocomplete="current-password" placeholder="Minimal 8 karakter" required><small data-error-for="password"></small></label>
                        <label class="form-field register-field" hidden><span>Ulangi kata sandi</span><input name="password_confirmation" type="password" autocomplete="new-password" placeholder="Masukkan kembali kata sandi"><small data-error-for="password_confirmation"></small></label>
                        <button class="button button-primary form-submit" type="submit"><span data-submit-label>Masuk</span><span class="button-spinner" aria-hidden="true"></span></button>
                    </form>
                    <p class="auth-switch"><span data-switch-copy>Belum punya akun?</span> <a data-switch-link href="/register">Daftar sekarang</a></p>
                    <p class="demo-hint">Akun demo creator: <strong>creator@flipplay.test</strong> · <strong>password123</strong></p>
                </div>
            </section>

            <section class="studio section-wrap" id="studio" data-studio-only hidden>
                <div class="studio-heading"><div><p class="eyebrow">RUANG KREATOR</p><h1>Creator Studio<span class="brand-period">.</span></h1><p class="section-description">Atur katalog FlipPlay dan tambahkan cerita baru untuk ditonton.</p></div><div class="studio-badge"><span class="badge-dot"></span> CREATOR ACCESS</div></div>
                <div class="studio-layout">
                    <section class="editor-card">
                        <div class="card-heading"><div><p class="eyebrow" data-editor-eyebrow>KONTEN BARU</p><h2 data-editor-title>Tambah judul</h2></div><button class="card-icon" data-add-media type="button" aria-label="Mulai tambah konten baru">＋</button></div>
                        <div class="form-alert" data-studio-alert role="alert" hidden></div>
                        <form class="media-form" data-media-form novalidate>
                            <input type="hidden" name="media_id">
                            <label class="form-field full-field"><span>Judul</span><input name="title" maxlength="255" placeholder="Contoh: Interstellar" required><small data-error-for="title"></small></label>
                            <div class="form-row"><label class="form-field"><span>Tipe</span><select name="type" required><option value="">Pilih tipe</option><option>Movie</option><option>Series</option><option>Anime</option><option>Documentary</option></select><small data-error-for="type"></small></label><label class="form-field"><span>Genre</span><input name="genre" maxlength="100" placeholder="Sci-Fi" required><small data-error-for="genre"></small></label></div>
                            <div class="form-row"><label class="form-field"><span>Tahun rilis</span><input name="year" type="number" min="1888" max="2100" placeholder="2024" required><small data-error-for="year"></small></label><label class="form-field"><span>Durasi <em>(menit, opsional)</em></span><input name="duration" type="number" min="1" placeholder="120"><small data-error-for="duration"></small></label></div>
                            <label class="upload-field"><input name="image" type="file" accept="image/jpeg,image/png,image/webp"><span class="upload-icon">↥</span><span class="upload-copy"><strong data-upload-label>Pilih gambar cover</strong><small>JPG, PNG, atau WEBP · maks. 2 MB</small></span><span class="upload-status" data-upload-status></span></label>
                            <small class="field-error" data-error-for="image"></small>
                            <div class="form-actions"><button class="button button-primary form-submit" type="submit"><span data-media-submit-label>Simpan konten</span><span class="button-spinner" aria-hidden="true"></span></button><button class="button button-quiet cancel-edit" type="button" hidden>Batal edit</button></div>
                        </form>
                    </section>
                    <section class="studio-library"><div class="library-heading"><div><p class="eyebrow">KATALOG FLIPPLAY</p><h2>Konten kamu</h2></div><span class="count-pill" data-media-count>0 judul</span></div><div class="status-message" data-studio-status role="status" hidden></div><div class="studio-list" data-studio-list aria-live="polite"></div></section>
                </div>
            </section>
        </main>
        <footer class="site-footer"><a class="brand footer-brand" href="/"><span class="brand-mark">F</span>flipplay<span class="brand-period">.</span></a><span>Cerita hebat, selalu dekat.</span><span>© 2026 FLIPPLAY</span></footer>
        <div class="toast" data-toast role="status" aria-live="polite"></div>
    </div>
</body>
</html>
