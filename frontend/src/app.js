const TOKEN_KEY = 'flipplay.access_token';
const USER_KEY = 'flipplay.user';
const favoriteIds = new Set();
const configuredApiBase = import.meta.env.VITE_API_BASE_URL;
const apiBase = (configuredApiBase || document.querySelector('meta[name="api-base-url"]')?.content || '/api').replace(/\/$/, '');
const page = window.location.pathname.replace(/^\/+|\/+$/g, '') || 'home';
const token = () => localStorage.getItem(TOKEN_KEY);
const currentUser = () => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
};
const unwrap = (payload) => payload?.data ?? payload;

function saveSession(payload) {
    const user = unwrap(payload?.user);
    if (!payload?.access_token || !user) throw new Error('Respons login API tidak berisi token atau profil pengguna.');
    localStorage.setItem(TOKEN_KEY, payload.access_token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
}

async function api(path, options = {}) {
    const headers = new Headers(options.headers || {});
    headers.set('Accept', 'application/json');
    if (token()) headers.set('Authorization', `Bearer ${token()}`);

    const response = await fetch(`${apiBase}${path}`, { ...options, headers });
    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json') ? await response.json() : null;
    if (!response.ok) {
        const error = new Error(payload?.message || `Request gagal (${response.status}).`);
        error.status = response.status;
        error.errors = payload?.errors || {};
        throw error;
    }
    return payload;
}

function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

function toast(message, kind = 'success') {
    const element = document.querySelector('[data-toast]');
    if (!element) return;
    element.textContent = message;
    element.className = `toast is-visible ${kind === 'error' ? 'toast-error' : ''}`;
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => element.classList.remove('is-visible'), 3400);
}

function showStatus(element, message, kind = '') {
    if (!element) return;
    element.hidden = !message;
    element.textContent = message;
    element.classList.toggle('is-error', kind === 'error');
}

function scrollToRequestedSection() {
    if (!window.location.hash) return;
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) window.requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

function setBusy(form, busy) {
    form.classList.toggle('is-busy', busy);
    form.querySelectorAll('button[type="submit"]').forEach((button) => { button.disabled = busy; });
}

function showFieldErrors(form, errors = {}) {
    form.querySelectorAll('[data-error-for]').forEach((node) => {
        const field = node.dataset.errorFor;
        node.textContent = errors[field]?.[0] || '';
        form.elements[field]?.classList.toggle('has-error', Boolean(errors[field]?.length));
    });
}

function redirectToLogin(message) {
    clearSession();
    if (message) sessionStorage.setItem('flipplay.notice', message);
    window.location.replace('/login');
}

function updateNavigation(user) {
    document.querySelectorAll('.auth-link').forEach((link) => { link.hidden = Boolean(user); });
    const name = document.querySelector('[data-account-name]');
    if (name) {
        name.hidden = !user;
        name.textContent = user ? `Halo, ${user.name}` : '';
    }
    document.querySelectorAll('.logout-button').forEach((button) => { button.hidden = !user; });
    document.querySelectorAll('.creator-link').forEach((link) => { link.hidden = user?.role !== 'creator'; });
    document.querySelectorAll('.favorites-link').forEach((link) => { link.hidden = user?.role !== 'user'; });
}

async function signOut() {
    const buttons = [...document.querySelectorAll('.logout-button')];
    buttons.forEach((button) => { button.disabled = true; button.textContent = 'Keluar…'; });
    try {
        if (token()) await api('/auth/logout', { method: 'POST' });
    } catch { /* Token mungkin sudah kedaluwarsa; sesi lokal tetap dihapus. */ }
    clearSession();
    window.location.assign('/');
}

document.querySelectorAll('.logout-button').forEach((button) => button.addEventListener('click', signOut));

function makeMediaCard(media, creator = false) {
    const card = document.createElement('article');
    card.className = creator ? 'studio-item' : 'media-card';
    const art = document.createElement('div');
    art.className = creator ? 'studio-thumb' : 'media-art';
    if (media.image_url) {
        const image = document.createElement('img');
        image.src = media.image_url;
        image.alt = `Cover ${media.title}`;
        image.loading = 'lazy';
        image.onerror = () => { image.remove(); art.classList.add('art-fallback'); };
        art.append(image);
    } else {
        art.classList.add('art-fallback');
        const mark = document.createElement('span');
        mark.className = 'fallback-mark';
        mark.textContent = 'F';
        art.append(mark);
    }
    const palette = ['art-coral', 'art-lilac', 'art-gold', 'art-blue', 'art-green'];
    const colorIndex = [...String(media.title || '')].reduce((total, character) => total + character.charCodeAt(0), 0) % palette.length;
    art.classList.add(palette[colorIndex]);

    const info = document.createElement('div');
    info.className = creator ? 'studio-item-info' : 'media-card-info';
    const meta = document.createElement('p');
    meta.className = creator ? 'studio-meta' : 'media-meta';
    meta.textContent = [media.type, media.year].filter(Boolean).join('  ·  ');
    const title = document.createElement(creator ? 'h3' : 'h2');
    title.textContent = media.title;
    const genre = document.createElement('p');
    genre.className = 'media-genre';
    genre.textContent = media.genre;
    info.append(meta, title, genre);
    card.append(art, info);

    if (!creator && currentUser()?.role === 'user') {
        const favorite = document.createElement('button');
        favorite.type = 'button';
        favorite.className = 'favorite-button';
        favorite.dataset.favoriteMedia = String(media.id);
        favorite.setAttribute('aria-pressed', String(favoriteIds.has(Number(media.id))));
        favorite.textContent = favoriteIds.has(Number(media.id)) ? '\u2665 Favorit tersimpan' : '\u2661 Tambah favorit';
        card.append(favorite);
    }

    if (creator) {
        const actions = document.createElement('div');
        actions.className = 'studio-item-actions';
        const edit = document.createElement('button');
        edit.type = 'button'; edit.className = 'icon-button'; edit.dataset.editMedia = String(media.id); edit.setAttribute('aria-label', `Edit ${media.title}`); edit.textContent = '↗';
        const remove = document.createElement('button');
        remove.type = 'button'; remove.className = 'icon-button danger-button'; remove.dataset.deleteMedia = String(media.id); remove.setAttribute('aria-label', `Hapus ${media.title}`); remove.textContent = '×';
        actions.append(edit, remove); card.append(actions);
    } else if (media.duration) {
        const duration = document.createElement('span');
        duration.className = 'duration-tag'; duration.textContent = `${media.duration} mnt`; card.append(duration);
    }
    return card;
}

async function loadFavorites() {
    favoriteIds.clear();
    if (!token() || currentUser()?.role !== 'user') return;

    try {
        const favorites = unwrap(await api('/favorites')) || [];
        favorites.forEach((media) => favoriteIds.add(Number(media.id)));
    } catch (error) {
        if (error.status === 401) clearSession();
    }
}

async function loadHomeFavorites() {
    const section = document.querySelector('[data-home-favorites]');
    if (!section || currentUser()?.role !== 'user') return;

    const grid = document.querySelector('[data-home-favorites-grid]');
    const status = document.querySelector('[data-home-favorites-status]');
    section.hidden = false;
    try {
        const favorites = unwrap(await api('/favorites')) || [];
        favoriteIds.clear();
        favorites.forEach((media) => favoriteIds.add(Number(media.id)));
        if (!favorites.length) showStatus(status, 'Belum ada film favorit. Tambahkan film dari katalog.');
        else {
            showStatus(status, '');
            grid.replaceChildren(...favorites.map((media) => makeMediaCard(media)));
        }
    } catch (error) {
        if (error.status === 401) { clearSession(); updateNavigation(null); section.hidden = true; return; }
        showStatus(status, error.message || 'Daftar favorit gagal dimuat.', 'error');
    }
}

async function loadCatalog(search = '') {
    const grid = document.querySelector('[data-media-grid]');
    const status = document.querySelector('[data-catalog-status]');
    if (!grid) return;
    grid.setAttribute('aria-busy', 'true');
    showStatus(status, 'Memuat katalog FlipPlay…');
    try {
        const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
        const media = unwrap(await api(`/media${query}`)) || [];
        grid.replaceChildren();
        if (!media.length) showStatus(status, search ? 'Tidak ada judul yang cocok dengan pencarian.' : 'Belum ada konten. Creator akan segera menambahkan pilihan baru.');
        else {
            showStatus(status, '');
            media.forEach((item) => grid.append(makeMediaCard(item)));
        }
    } catch (error) {
        showStatus(status, error.message || 'Katalog gagal dimuat. Silakan coba lagi.', 'error');
    } finally { grid.removeAttribute('aria-busy'); }
}

document.querySelector('[data-media-grid]')?.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-favorite-media]');
    if (!button) return;

    const mediaId = Number(button.dataset.favoriteMedia);
    const isFavorite = favoriteIds.has(mediaId);
    button.disabled = true;
    try {
        if (isFavorite) {
            await api(`/favorites/${mediaId}`, { method: 'DELETE' });
            favoriteIds.delete(mediaId);
            button.setAttribute('aria-pressed', 'false');
            button.textContent = '\u2661 Tambah favorit';
            const favoriteCard = button.closest('.media-card');
            const onHome = Boolean(favoriteCard?.closest('[data-home-favorites]'));
            if (page === 'favorites' || onHome) {
                favoriteCard?.remove();
                const favoritesGrid = document.querySelector(onHome ? '[data-home-favorites-grid]' : '[data-favorites-grid]');
                if (favoritesGrid && !favoritesGrid.children.length) {
                    showStatus(document.querySelector(onHome ? '[data-home-favorites-status]' : '[data-favorites-status]'), 'Belum ada film favorit. Tambahkan film dari katalog.');
                }
            }
            toast('Film dihapus dari favorit.');
        } else {
            await api(`/favorites/${mediaId}`, { method: 'POST' });
            favoriteIds.add(mediaId);
            button.setAttribute('aria-pressed', 'true');
            button.textContent = '\u2665 Favorit tersimpan';
            if (page === 'home') {
                const homeGrid = document.querySelector('[data-home-favorites-grid]');
                const homeStatus = document.querySelector('[data-home-favorites-status]');
                if (homeGrid) {
                    const favorites = unwrap(await api('/favorites')) || [];
                    homeGrid.replaceChildren(...favorites.map((media) => makeMediaCard(media)));
                    showStatus(homeStatus, favorites.length ? '' : 'Belum ada film favorit. Tambahkan film dari katalog.');
                }
            }
            toast('Film ditambahkan ke favorit.');
        }
    } catch (error) {
        toast(error.message || 'Favorit gagal diperbarui.', 'error');
    } finally {
        button.disabled = false;
    }
});

let searchTimer;
document.querySelector('#media-search')?.addEventListener('input', (event) => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => loadCatalog(event.target.value), 250);
});

function setupAuthForm() {
    const form = document.querySelector('[data-auth-form]');
    if (!form) return;
    const registering = page === 'register';
    document.querySelectorAll('.register-field').forEach((field) => { field.hidden = !registering; });
    document.querySelector('[data-auth-eyebrow]').textContent = registering ? 'BUAT AKUN FLIPPLAY' : 'AKUN FLIPPLAY';
    document.querySelector('[data-auth-title]').textContent = registering ? 'Mulai ceritamu.' : 'Senang melihatmu.';
    document.querySelector('[data-auth-subtitle]').textContent = registering ? 'Daftar gratis untuk mulai menjelajahi FlipPlay.' : 'Masuk untuk melanjutkan menjelajahi FlipPlay.';
    document.querySelector('[data-submit-label]').textContent = registering ? 'Buat akun' : 'Masuk';
    document.querySelector('[data-switch-copy]').textContent = registering ? 'Sudah punya akun?' : 'Belum punya akun?';
    const switchLink = document.querySelector('[data-switch-link]');
    switchLink.href = registering ? '/login#auth' : '/register#auth';
    switchLink.textContent = registering ? 'Masuk di sini' : 'Daftar sekarang';

    const notice = sessionStorage.getItem('flipplay.notice');
    if (notice) {
        showStatus(document.querySelector('[data-form-alert]'), notice, 'error');
        sessionStorage.removeItem('flipplay.notice');
    }

    form.addEventListener('input', (event) => {
        const name = event.target.name;
        if (name) showFieldErrors(form, { [name]: [] });
        showStatus(document.querySelector('[data-form-alert]'), '');
    });
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        showFieldErrors(form);
        showStatus(document.querySelector('[data-form-alert]'), '');
        setBusy(form, true);
        const values = Object.fromEntries(new FormData(form).entries());
        const body = registering
            ? { name: values.name.trim(), email: values.email.trim(), password: values.password, password_confirmation: values.password_confirmation }
            : { email: values.email.trim(), password: values.password };
        try {
            const result = await api(registering ? '/auth/register' : '/auth/login', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
            });
            const user = saveSession(result);
            window.location.assign(user.role === 'creator' ? '/creator' : '/');
        } catch (error) {
            if (error.status === 422) showFieldErrors(form, error.errors);
            showStatus(document.querySelector('[data-form-alert]'), error.message || 'Tidak dapat menghubungi server. Periksa koneksi API.', 'error');
        } finally { setBusy(form, false); }
    });
}

function setStudioEdit(media) {
    const form = document.querySelector('[data-media-form]');
    form.elements.media_id.value = media?.id || '';
    ['title', 'type', 'genre', 'year', 'duration'].forEach((field) => { form.elements[field].value = media?.[field] ?? ''; });
    form.elements.image.value = '';
    document.querySelector('[data-upload-label]').textContent = media?.image_url ? 'Pilih gambar baru (opsional)' : 'Pilih gambar cover';
    document.querySelector('[data-editor-eyebrow]').textContent = media ? 'UBAH KONTEN' : 'KONTEN BARU';
    document.querySelector('[data-editor-title]').textContent = media ? 'Edit judul' : 'Tambah judul';
    document.querySelector('[data-media-submit-label]').textContent = media ? 'Simpan perubahan' : 'Simpan konten';
    document.querySelector('.cancel-edit').hidden = !media;
    showFieldErrors(form);
    showStatus(document.querySelector('[data-studio-alert]'), '');
    if (media) document.querySelector('[data-media-form]').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function loadStudio() {
    const list = document.querySelector('[data-studio-list]');
    const status = document.querySelector('[data-studio-status]');
    list.setAttribute('aria-busy', 'true');
    showStatus(status, 'Memuat konten kamu…');
    try {
        const media = unwrap(await api('/creator/media')) || [];
        list.replaceChildren();
        document.querySelector('[data-media-count]').textContent = `${media.length} judul`;
        if (!media.length) showStatus(status, 'Belum ada konten. Tambahkan judul pertamamu lewat form di samping.');
        else {
            showStatus(status, '');
            media.forEach((item) => list.append(makeMediaCard(item, true)));
        }
    } catch (error) {
        if (error.status === 401) { redirectToLogin('Sesi berakhir atau token tidak valid. Silakan masuk kembali.'); return; }
        if (error.status === 403) {
            clearSession();
            sessionStorage.setItem('flipplay.notice', 'Akses Creator Studio hanya tersedia untuk akun creator.');
            window.location.replace('/');
            return;
        }
        showStatus(status, error.message || 'Creator Studio gagal dimuat.', 'error');
    } finally { list.removeAttribute('aria-busy'); }
}

function setupStudioForm() {
    const form = document.querySelector('[data-media-form]');
    if (!form) return;
    document.querySelector('[data-add-media]')?.addEventListener('click', () => setStudioEdit(null));
    form.elements.image.addEventListener('change', () => {
        const file = form.elements.image.files[0];
        document.querySelector('[data-upload-label]').textContent = file?.name || 'Pilih gambar cover';
        showFieldErrors(form, { image: [] });
    });
    form.addEventListener('input', (event) => {
        if (event.target.name) showFieldErrors(form, { [event.target.name]: [] });
        showStatus(document.querySelector('[data-studio-alert]'), '');
    });
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const image = form.elements.image.files[0];
        if (image && image.size > 2 * 1024 * 1024) {
            showFieldErrors(form, { image: ['Ukuran gambar maksimal 2 MB.'] });
            return;
        }
        showFieldErrors(form);
        showStatus(document.querySelector('[data-studio-alert]'), '');
        setBusy(form, true);
        const id = form.elements.media_id.value;
        const fields = ['title', 'type', 'genre', 'year', 'duration'];
        const body = {};
        fields.forEach((field) => {
            const value = form.elements[field].value.trim();
            if (value !== '') body[field] = field === 'year' || field === 'duration' ? Number(value) : value;
        });
        try {
            let result;
            if (image) {
                const multipart = new FormData();
                Object.entries(body).forEach(([key, value]) => multipart.append(key, String(value)));
                multipart.append('image', image);
                if (id) multipart.append('_method', 'PUT');
                result = await api(id ? `/creator/media/${id}` : '/creator/media', { method: 'POST', body: multipart });
            } else {
                result = await api(id ? `/creator/media/${id}` : '/creator/media', {
                    method: id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
                });
            }
            setStudioEdit(null);
            await loadStudio();
            await loadCatalog();
            toast(id ? 'Perubahan konten berhasil disimpan.' : 'Konten baru berhasil ditambahkan.');
        } catch (error) {
            if (error.status === 401) { redirectToLogin('Sesi berakhir saat menyimpan konten. Silakan masuk kembali.'); return; }
            if (error.status === 422) showFieldErrors(form, error.errors);
            showStatus(document.querySelector('[data-studio-alert]'), error.message || 'Konten gagal disimpan.', 'error');
        } finally { setBusy(form, false); }
    });
    document.querySelector('.cancel-edit').addEventListener('click', () => setStudioEdit(null));
    document.querySelector('[data-studio-list]').addEventListener('click', async (event) => {
        const editButton = event.target.closest('[data-edit-media]');
        if (editButton) {
            const id = editButton.dataset.editMedia;
            editButton.disabled = true;
            editButton.textContent = '…';
            showStatus(status, 'Memuat detail konten…');
            try {
                const media = unwrap(await api(`/creator/media/${id}`));
                setStudioEdit(media);
            } catch (error) {
                if (error.status === 401) { redirectToLogin('Sesi berakhir. Silakan masuk kembali.'); return; }
                toast(error.message || 'Detail konten gagal dimuat.', 'error');
            } finally {
                editButton.disabled = false;
                editButton.textContent = '↗';
                showStatus(status, '');
            }
            return;
        }
        const deleteButton = event.target.closest('[data-delete-media]');
        if (!deleteButton) return;
        const card = deleteButton.closest('.studio-item');
        const title = card?.querySelector('h3')?.textContent || 'konten ini';
        if (!window.confirm(`Hapus “${title}” dari katalog?`)) return;
        deleteButton.disabled = true;
        deleteButton.textContent = '…';
        try {
            await api(`/creator/media/${deleteButton.dataset.deleteMedia}`, { method: 'DELETE' });
            await loadStudio();
            await loadCatalog();
            toast('Konten berhasil dihapus.');
        } catch (error) {
            if (error.status === 401) { redirectToLogin('Sesi berakhir. Silakan masuk kembali.'); return; }
            toast(error.message || 'Konten gagal dihapus.', 'error');
            deleteButton.disabled = false;
            deleteButton.textContent = '×';
        }
    });
}

async function boot() {
    let user = currentUser();
    updateNavigation(user);
    await loadFavorites();
    if (page === 'creator') {
        if (!token()) { redirectToLogin('Masuk sebagai creator untuk membuka Creator Studio.'); return; }
        document.querySelector('[data-studio-only]').hidden = false;
        try {
            const result = await api('/auth/me');
            user = unwrap(result);
            localStorage.setItem(USER_KEY, JSON.stringify(user));
            if (user.role !== 'creator') {
                clearSession();
                sessionStorage.setItem('flipplay.notice', 'Akses Creator Studio hanya tersedia untuk akun creator.');
                window.location.replace('/');
                return;
            }
        } catch (error) {
            if (error.status === 401) { redirectToLogin('Sesi berakhir atau token tidak valid. Silakan masuk kembali.'); return; }
            showStatus(document.querySelector('[data-studio-status]'), error.message || 'Profil akun gagal diverifikasi.', 'error');
            document.querySelector('[data-studio-only]').hidden = true;
            return;
        }
        document.querySelectorAll('[data-home-only]').forEach((section) => { section.hidden = false; });
        updateNavigation(user);
        scrollToRequestedSection();
        setupStudioForm();
        await Promise.all([loadStudio(), loadCatalog()]);
        return;
    }
    if (page === 'favorites') {
        if (!token() || user?.role !== 'user') { redirectToLogin('Masuk sebagai user untuk melihat daftar favorit.'); return; }
        document.querySelectorAll('[data-home-only]').forEach((section) => { section.hidden = false; });
        const grid = document.querySelector('[data-favorites-grid]');
        const status = document.querySelector('[data-favorites-status]');
        document.querySelector('[data-favorites-only]').hidden = false;
        await loadCatalog();
        try {
            const favorites = unwrap(await api('/favorites')) || [];
            favoriteIds.clear();
            favorites.forEach((media) => favoriteIds.add(Number(media.id)));
            if (!favorites.length) showStatus(status, 'Belum ada film favorit. Tambahkan film dari katalog.');
            else {
                showStatus(status, '');
                favorites.forEach((media) => grid.append(makeMediaCard(media)));
            }
        } catch (error) {
            if (error.status === 401) { redirectToLogin('Sesi berakhir. Silakan masuk kembali.'); return; }
            showStatus(status, error.message || 'Daftar favorit gagal dimuat.', 'error');
        }
        document.querySelector('#favorites')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
    }
    if (page === 'login' || page === 'register') {
        if (user && token()) {
            if (user.role === 'creator') { window.location.replace('/creator'); return; }
            window.location.replace('/'); return;
        }
        document.querySelector('[data-auth-only]').hidden = false;
        setupAuthForm();
        scrollToRequestedSection();
        return;
    }
    document.querySelectorAll('[data-home-only]').forEach((section) => { section.hidden = false; });
    scrollToRequestedSection();
    const notice = sessionStorage.getItem('flipplay.notice');
    if (notice) { toast(notice, 'error'); sessionStorage.removeItem('flipplay.notice'); }
    if (token() && user?.role === 'creator') {
        try {
            const profile = unwrap(await api('/auth/me'));
            user = profile;
            localStorage.setItem(USER_KEY, JSON.stringify(user));
            updateNavigation(user);
            if (user.role === 'creator') {
                document.querySelector('[data-studio-only]').hidden = false;
                setupStudioForm();
                await Promise.all([loadStudio(), loadCatalog()]);
                return;
            }
        } catch (error) {
            if (error.status === 401) {
                clearSession();
                updateNavigation(null);
                toast('Sesi berakhir. Masuk kembali untuk membuka Creator Studio.', 'error');
            }
        }
    }
    await loadCatalog();
    await loadHomeFavorites();
}

boot();
