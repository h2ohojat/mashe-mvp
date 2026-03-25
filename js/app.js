/**
 * ==========================================
 * MASHE MVP - Shared Utilities
 * ==========================================
 */

const APP = {
    // مسیر فایل‌های داده
    paths: {
        config: 'data/config.json',
        contents: 'data/contents.json',
        actors: 'data/actors.json'
    },

    // کش داده‌ها
    cache: {
        config: null,
        contents: null,
        actors: null
    },

    /**
     * بارگذاری فایل JSON
     */
    async loadJSON(path) {
        try {
            const response = await fetch(path);
            if (!response.ok) throw new Error(`Failed to load ${path}`);
            return await response.json();
        } catch (error) {
            console.error('Error loading JSON:', error);
            return null;
        }
    },

    /**
     * بارگذاری config.json
     */
    async getConfig() {
        if (!this.cache.config) {
            this.cache.config = await this.loadJSON(this.paths.config);
        }
        return this.cache.config;
    },

    /**
     * بارگذاری contents.json
     */
    async getContents() {
        const data = await this.loadJSON(this.paths.contents);
        return data || [];
    },

    /**
     * بارگذاری actors.json
     */
    async getActors() {
        if (!this.cache.actors) {
            this.cache.actors = await this.loadJSON(this.paths.actors);
        }
        return this.cache.actors || [];
    },

    /**
     * ذخیره محتوا در localStorage (MVP)
     */
    saveContentsLocal(contents) {
        localStorage.setItem('mashe_contents', JSON.stringify(contents));
    },

    /**
     * خواندن محتوا از localStorage
     */
    getContentsLocal() {
        const data = localStorage.getItem('mashe_contents');
        return data ? JSON.parse(data) : null;
    },

    /**
     * تولید ID جدید
     */
    generateId(contents) {
        if (!contents || contents.length === 0) return 1;
        const maxId = Math.max(...contents.map(c => c.id));
        return maxId + 1;
    },

    /**
     * تاریخ شمسی امروز (ساده)
     */
    getTodayPersian() {
        const today = new Date();
        const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
        // فرمت ساده - در نسخه واقعی از کتابخانه استفاده شود
        return today.toLocaleDateString('fa-IR', options);
    },

    /**
     * پیدا کردن نام از ID
     */
    getNameById(list, id) {
        const item = list.find(i => i.id === id);
        return item ? item.name : id;
    },

    /**
     * کپی متن به کلیپ‌بورد
     */
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            console.error('Copy failed:', err);
            return false;
        }
    },

    /**
     * نمایش پیام موقت
     */
    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }
};