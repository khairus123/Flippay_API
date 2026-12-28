# FlipPlay REST API

## Peta kode: backend dan frontend

Repository ini sekarang memiliki dua bagian kode terpisah: Laravel menjadi backend API dan project Vite di `frontend/` menjadi frontend web.

| Bagian | Lokasi utama | Tugas |
| --- | --- | --- |
| Backend API | `app/Http/Controllers/Api/`, `app/Http/Requests/`, `app/Http/Resources/` | Menangani request API, validasi, dan respons JSON |
| Model dan akses data | `app/Models/`, `database/` | Model Eloquent, migration, dan seeder |
| Route API | `routes/api.php` | Endpoint dengan prefix `/api` |
| Frontend | `frontend/index.html`, `frontend/src/` | Halaman, JavaScript, CSS, dan server Vite |
| Konfigurasi API frontend | `frontend/.env.example` | URL backend API untuk browser |
| Route web backend | `routes/web.php` | Info singkat API di root; endpoint aplikasi ada di `/api` |
| CORS backend | `config/cors.php` | Mengizinkan frontend lokal mengakses API |

Folder `Index.php` dan `src/` yang ada satu tingkat di luar repository ini merupakan program terminal terpisah. Folder tersebut bukan bagian dari aplikasi Laravel atau repository GitHub ini.

Jalankan backend dari folder ini dengan `php artisan serve --host=127.0.0.1 --port=8000`. Jalankan frontend dari `frontend/` dengan `npm install` lalu `npm run dev` (UI: `http://127.0.0.1:5173`).

REST API untuk mengelola media FlipPlay dan koleksi media milik pengguna. Dibuat dengan Laravel 12 dan membutuhkan PHP 8.4 atau lebih baru.

Di Laragon pilih Menu -> PHP -> Version -> php-8.4.1, lalu buka ulang terminal. Pastikan `php -v` menampilkan PHP 8.4 sebelum menjalankan Composer atau Artisan.

## Menjalankan project

```bash
composer install
copy .env.example .env
php artisan key:generate
```

Project ini menggunakan MySQL dari Laragon. Nyalakan MySQL di Laragon, lalu buat database bernama `flipplay_api` (misalnya lewat HeidiSQL atau phpMyAdmin). `.env.example` sudah memakai pengaturan standar Laragon (`root` tanpa password); sesuaikan `.env` jika konfigurasi MySQL-mu berbeda.

Setelah database dibuat, jalankan migration dan server:

```bash
php artisan migrate
php artisan serve
```

Data uji yang sebelumnya tersimpan di SQLite tidak otomatis dipindahkan. Seeder Modul 5 membuat akun user dan creator; media bisa ditambahkan kembali melalui Creator Studio setelah tersambung ke MySQL.

Base URL lokal: `http://127.0.0.1:8000/api`. Request JSON memakai header `Accept: application/json` dan `Content-Type: application/json`. Untuk unggah file, gunakan `multipart/form-data`.

## Endpoint

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/media` | Daftar media; filter judul dengan `?search=batman` |
| GET | `/media/{id}` | Detail media dan pengguna yang menyimpannya |
| GET | `/favorites` | Daftar favorit akun yang sedang login |
| POST | `/favorites/{mediaId}` | Menambahkan media ke favorit akun yang sedang login |
| DELETE | `/favorites/{mediaId}` | Menghapus media dari favorit akun yang sedang login |
| GET | `/users` | Daftar pengguna dan koleksi mereka |
| POST | `/users` | Endpoint pengguna Modul 4; role baru tetap `user` |
| GET | `/users/{id}` | Detail pengguna dan koleksinya |
| GET | `/users/{id}/media` | Melihat koleksi pengguna |
| POST | `/users/{id}/media/{mediaId}` | Menambahkan media ke koleksi (409 jika sudah ada) |
| DELETE | `/users/{id}/media/{mediaId}` | Menghapus media dari koleksi |
| POST | `/auth/register` | Registrasi akun ber-role `user` dan menerima JWT |
| POST | `/auth/login` | Login dan menerima JWT |
| POST | `/auth/logout` | Logout dan blacklist token (perlu JWT) |
| GET | `/auth/me` | Profil akun dari JWT (perlu JWT) |
| GET/POST | `/creator/media` | Daftar/buat media di Creator Studio (perlu role `creator`) |
| GET/PUT/PATCH/DELETE | `/creator/media/{id}` | Baca/ubah/hapus media (perlu role `creator`) |

Contoh body untuk membuat media:

```json
{
  "title": "Interstellar",
  "type": "Movie",
  "genre": "Sci-Fi",
  "year": 2014,
  "duration": 169
}
```

Contoh body untuk membuat pengguna melalui endpoint Modul 4:

```json
{
  "name": "Khairus",
  "email": "khairus@example.com",
  "password": "password123"
}
```

Request API divalidasi menggunakan `FormRequest` (`StoreMediaRequest` dan `UpdateMediaRequest`). Jika validasi gagal, `bootstrap/app.php` menangani `ValidationException` dan mengembalikan HTTP 422 dalam format JSON berisi `message` serta rincian `errors`. Judul media harus unik.

## Urutan mencoba di Postman

1. `POST /api/auth/register` untuk membuat akun user, atau jalankan seeder untuk akun creator.
2. Login sebagai creator, lalu `POST /api/creator/media` untuk membuat media dan catat `data.id`.
3. `POST /api/users/{userId}/media/{mediaId}` untuk memasukkan media ke koleksi.
4. `GET /api/users/{userId}/media` untuk melihat koleksi dan relasinya.
5. Kirim lagi request langkah 3 untuk melihat respons duplikat `409`.
6. `DELETE /api/users/{userId}/media/{mediaId}` untuk menghapus media dari koleksi.
7. Coba `POST /api/creator/media` dengan `title` kosong atau judul yang sama untuk melihat validasi `422`.

## Demo Form Request Validation & error 422

Kirim request berikut di Postman untuk membuat media dengan data tidak valid:

```http
POST /api/creator/media
Accept: application/json
Content-Type: application/json
```

```json
{
  "title": "",
  "type": "Movie",
  "genre": "Sci-Fi",
  "year": 2014
}
```

`StoreMediaRequest` menolak `title` yang kosong. Kirim request dengan Bearer token milik creator. Respons yang diharapkan memiliki status **422 Unprocessable Content** dan bentuk berikut (isi pesan dapat mengikuti bahasa Laravel):

```json
{
  "message": "The title field is required.",
  "errors": {
    "title": [
      "The title field is required."
    ]
  }
}
```

Respons serupa juga bisa dilihat dengan `POST /api/users` tanpa `email`, atau mengirim `year` media sebagai teks. Header `Accept: application/json` memastikan klien API menerima JSON.

Semua endpoint tercatat dengan `php artisan route:list --path=api`.

## Modul 5: setup dan demo Postman

Pasang dependensi dari composer.lock, siapkan .env dan database MySQL seperti bagian setup di atas, lalu jalankan:

~~~bash
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve
~~~

Jalankan php artisan jwt:secret sekali saja untuk membuat JWT_SECRET di .env. Seeder menyediakan akun demo:

| Role | Email | Password |
| --- | --- | --- |
| user | test@example.com | password123 |
| creator | creator@flipplay.test | password123 |

Di Postman, set base URL ke http://127.0.0.1:8000/api dan tambahkan header Accept: application/json. Login dengan POST /auth/login dan JSON berikut, salin access_token dari respons, lalu pilih Authorization -> Bearer Token.

~~~json
{
  "email": "creator@flipplay.test",
  "password": "password123"
}
~~~

Alur demo yang memenuhi skenario sukses dan gagal:

1. Register - POST /auth/register dengan name, email, password, dan password_confirmation. Kirim juga role=creator; respons tetap menunjukkan role user.
2. Login - login akun creator dari seeder dan gunakan access_token sebagai Bearer Token.
3. Proteksi rute - panggil GET /creator/media tanpa token untuk melihat 401. Login sebagai test@example.com dan panggil lagi untuk melihat 403. Token creator dapat mengaksesnya.
4. Creator Studio - dengan token creator, coba GET /creator/media, POST /creator/media, GET /creator/media/{id}, PUT /creator/media/{id}, dan DELETE /creator/media/{id}. Create/update menerima title, type, genre, year, duration, dan image opsional.
5. Upload gambar - untuk create, pilih Body -> form-data, isi field media sebagai Text dan image sebagai File (JPG/PNG/WEBP, maksimal 2 MB). Respons memberi image_url; buka URL tersebut di browser. Untuk update multipart, kirim POST /creator/media/{id} dengan field _method bernilai PUT.
6. Validasi upload - coba file PDF atau gambar lebih dari 2 MB; API harus mengembalikan 422. File valid disimpan di storage/app/public/media-images.
7. Logout - POST /auth/logout dengan token creator, lalu panggil GET /auth/me memakai token yang sama. Token yang sudah di-logout ditolak dengan 401.

Migration baru menambahkan kolom role dan image_path sehingga database Modul 4 dapat di-upgrade dengan php artisan migrate tanpa reset. Jalankan storage:link agar URL gambar publik menunjuk ke storage/app/public.

## Modul 6: menjalankan frontend

Frontend Modul 6 kini menjadi project Vite terpisah di folder `frontend/`. Browser memanggil backend Laravel melalui URL `VITE_API_BASE_URL`.

Salin `frontend/.env.example` menjadi `frontend/.env` (sudah di-ignore oleh Git), lalu pastikan berisi:

~~~dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000/api
~~~

Jalankan backend dan frontend di dua terminal:

~~~bash
php artisan serve --host=127.0.0.1 --port=8000
~~~

~~~bash
cd frontend
npm install
npm run dev
~~~

Buka `http://127.0.0.1:5173`. Untuk build frontend, jalankan `npm run build` dari folder `frontend/`.

### Alur demo frontend

1. Buka beranda untuk melihat katalog dari `GET /api/media`. Gunakan kolom pencarian untuk menyaring judul.
2. Daftar lewat **Daftar gratis**. Registrasi membuat akun ber-role `user` dan langsung menerima token JWT.
3. Akun `user` dapat menjelajahi katalog. Menu Creator Studio hanya muncul untuk akun ber-role `creator`.
4. User yang login dapat menekan **Tambah favorit** pada kartu film. Daftar tersimpan tampil di bagian **Favorit saya** tepat di bawah katalog Jelajahi; tombol di sana menghapus film dari daftar dan database.
5. Masuk memakai akun demo creator di atas. Buka **Creator Studio**, tambah judul, lalu coba mengosongkan judul atau mengisi tahun yang tidak valid untuk melihat error pada field.
6. Pilih cover JPG, PNG, atau WEBP berukuran maksimum 2 MB. Setelah berhasil diunggah, konten baru muncul di katalog beranda.
7. Gunakan tombol edit atau hapus pada daftar konten Creator Studio untuk mengubah atau menghapus judul.
8. Keluar, lalu buka `/creator` tanpa login. Halaman mengalihkan ke login. Coba juga akun `user`; Creator Studio menolaknya dan menampilkan pesan akses.
9. Token kedaluwarsa atau ditolak API mengembalikan pengguna ke login dengan pesan sesi yang jelas. Setelah logout, request creator tetap dilindungi oleh middleware API JWT dan role.

Token dan profil disimpan di `localStorage`. Request ke endpoint protected otomatis mengirim `Authorization: Bearer <token>`. Form upload mengirim `multipart/form-data`; request edit yang menyertakan gambar memakai `_method=PUT` agar sesuai dengan endpoint API Laravel. Pesan validasi HTTP 422 ditampilkan di bawah field terkait, dan tombol submit dinonaktifkan selama request berjalan.

### Endpoint Modul 6

| Method | Endpoint | Auth / role | Dipakai untuk |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Publik | Daftar sebagai user dan menerima JWT |
| POST | `/api/auth/login` | Publik | Login dan menerima JWT serta profil/role |
| GET | `/api/auth/me` | Bearer JWT | Memeriksa sesi dan role |
| POST | `/api/auth/logout` | Bearer JWT | Mengakhiri sesi/token |
| GET | `/api/media` | Publik | Memuat katalog; menerima `?search=judul` |
| GET | `/api/creator/media` | JWT, creator | Memuat konten untuk Creator Studio |
| POST | `/api/creator/media` | JWT, creator | Membuat konten; JSON atau `multipart/form-data` |
| GET | `/api/creator/media/{id}` | JWT, creator | Mengambil konten untuk diedit |
| PUT/PATCH | `/api/creator/media/{id}` | JWT, creator | Memperbarui data konten |
| DELETE | `/api/creator/media/{id}` | JWT, creator | Menghapus konten dan cover terkait |

Dokumentasi request siap impor tersedia di [`postman/FlipPlay Modul 6.postman_collection.json`](postman/FlipPlay%20Modul%206.postman_collection.json). Atur collection variable `baseUrl` dan jalankan login untuk menyimpan token ke variable `token`.
