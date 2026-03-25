/**
 * ==========================================
 * MASHE MVP - Admin Dashboard (v2)
 * با سیستم لاگین
 * ==========================================
 */

const AdminPanel = {
    // ═══════════════════════════════════════
    // تنظیمات لاگین (قابل تغییر)
    // ═══════════════════════════════════════
    AUTH: {
        username: 'admin',
        password: 'mashe1405',
        sessionKey: 'mashe_admin_session',
        sessionDuration: 24 * 60 * 60 * 1000 // 24 ساعت
    },

    config: null,
    contents: [],
    currentFilter: {
        persona: '',
        topic: '',
        audience: ''
    },
    editingId: null,

    /**
     * راه‌اندازی اولیه
     */
    async init() {
        // بررسی لاگین
        if (!this.isLoggedIn()) {
            this.renderLoginForm();
            return;
        }

        // بارگذاری config
        this.config = await APP.getConfig();
        if (!this.config) {
            alert('خطا در بارگذاری تنظیمات');
            return;
        }

        // بارگذاری محتوا
        this.contents = APP.getContentsLocal() || await APP.getContents();

        // نمایش داشبورد
        this.renderDashboard();
    },

    // ═══════════════════════════════════════
    // سیستم احراز هویت
    // ═══════════════════════════════════════

    /**
     * بررسی وضعیت لاگین
     */
    isLoggedIn() {
        const session = localStorage.getItem(this.AUTH.sessionKey);
        if (!session) return false;

        try {
            const data = JSON.parse(session);
            const now = Date.now();
            
            // بررسی انقضا
            if (now > data.expires) {
                this.logout();
                return false;
            }
            return true;
        } catch {
            return false;
        }
    },

    /**
     * لاگین
     */
    login(username, password) {
        if (username === this.AUTH.username && password === this.AUTH.password) {
            const session = {
                user: username,
                loginTime: Date.now(),
                expires: Date.now() + this.AUTH.sessionDuration
            };
            localStorage.setItem(this.AUTH.sessionKey, JSON.stringify(session));
            return true;
        }
        return false;
    },

    /**
     * خروج
     */
    logout() {
        localStorage.removeItem(this.AUTH.sessionKey);
        this.renderLoginForm();
    },

    /**
     * نمایش فرم لاگین
     */
    renderLoginForm() {
        const container = document.getElementById('main-content');
        if (!container) return;

        container.innerHTML = `
            <div class="login-wrapper">
                <div class="login-card">
                    <div class="login-header">
                        <div class="login-icon">🔐</div>
                        <h2>ورود به پنل مدیریت</h2>
                        <p>لطفاً اطلاعات ورود خود را وارد کنید</p>
                    </div>

                    <form id="login-form" class="login-form">
                        <div class="form-group">
                            <label>نام کاربری:</label>
                            <input 
                                type="text" 
                                id="login-username" 
                                placeholder="نام کاربری..."
                                autocomplete="username"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label>رمز عبور:</label>
                            <div class="password-field">
                                <input 
                                    type="password" 
                                    id="login-password" 
                                    placeholder="رمز عبور..."
                                    autocomplete="current-password"
                                    required
                                >
                                <button type="button" class="toggle-password" id="toggle-password">
                                    👁️
                                </button>
                            </div>
                        </div>

                        <div id="login-error" class="login-error" style="display:none;">
                            نام کاربری یا رمز عبور اشتباه است
                        </div>

                        <button type="submit" class="btn btn-primary btn-lg btn-block">
                            ورود به پنل
                        </button>
                    </form>

                    <div class="login-footer">
                        <a href="index.html">← بازگشت به صفحه اصلی</a>
                    </div>
                </div>
            </div>
        `;

        this.bindLoginEvents();
    },

    /**
     * اتصال رویدادهای لاگین
     */
    bindLoginEvents() {
        // فرم لاگین
        document.getElementById('login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // نمایش/مخفی رمز
        document.getElementById('toggle-password')?.addEventListener('click', () => {
            const input = document.getElementById('login-password');
            const btn = document.getElementById('toggle-password');
            
            if (input.type === 'password') {
                input.type = 'text';
                btn.textContent = '🙈';
            } else {
                input.type = 'password';
                btn.textContent = '👁️';
            }
        });

        // فوکوس روی اولین فیلد
        document.getElementById('login-username')?.focus();
    },

    /**
     * پردازش لاگین
     */
    handleLogin() {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        const errorEl = document.getElementById('login-error');

        if (this.login(username, password)) {
            APP.showToast('ورود موفق ✅');
            this.init(); // بارگذاری مجدد
        } else {
            errorEl.style.display = 'block';
            document.getElementById('login-password').value = '';
            
            // لرزش فرم
            document.querySelector('.login-card').classList.add('shake');
            setTimeout(() => {
                document.querySelector('.login-card').classList.remove('shake');
            }, 500);
        }
    },

    // ═══════════════════════════════════════
    // داشبورد اصلی
    // ═══════════════════════════════════════

    /**
     * نمایش داشبورد
     */
    renderDashboard() {
        const container = document.getElementById('main-content');
        if (!container) return;

        container.innerHTML = `
            <!-- هدر داشبورد -->
            <div class="dashboard-header">
                <div class="dashboard-title">
                    <h2>📋 مدیریت محتوا</h2>
                    <span class="content-stats">${this.contents.length} محتوا</span>
                </div>
                <button class="btn btn-secondary" id="btn-logout">
                    🚪 خروج
                </button>
            </div>

            <!-- بخش فرم -->
            <section class="section form-section">
                <div id="content-form"></div>
            </section>

            <!-- بخش فیلتر و لیست -->
            <section class="section list-section">
                <h3>لیست محتوا</h3>
                <div class="filters" id="filters"></div>
                <div class="content-list" id="content-list">
                    <div class="loading">در حال بارگذاری...</div>
                </div>
            </section>
        `;

        // ساخت اجزا
        this.renderFilters();
        this.renderContentList();
        this.renderForm();
        this.bindEvents();

        // دکمه خروج
        document.getElementById('btn-logout')?.addEventListener('click', () => {
            if (confirm('آیا می‌خواهید خارج شوید؟')) {
                this.logout();
            }
        });
    },

    /**
     * ساخت فیلترها
     */
    renderFilters() {
        const container = document.getElementById('filters');
        if (!container) return;

        container.innerHTML = `
            <div class="filter-group">
                <label>دسته کنشگر:</label>
                <select id="filter-persona">
                    <option value="">همه</option>
                    ${this.config.personas.map(p => 
                        `<option value="${p.id}">${p.name}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="filter-group">
                <label>حوزه موضوعی:</label>
                <select id="filter-topic">
                    <option value="">همه</option>
                    ${this.config.topics.map(t => 
                        `<option value="${t.id}">${t.name}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="filter-group">
                <label>مخاطب:</label>
                <select id="filter-audience">
                    <option value="">همه</option>
                    ${this.config.audiences.map(a => 
                        `<option value="${a.id}">${a.name}</option>`
                    ).join('')}
                </select>
            </div>
        `;
    },

    /**
     * ساخت فرم افزودن/ویرایش
     */
    renderForm() {
        const container = document.getElementById('content-form');
        if (!container) return;

        container.innerHTML = `
            <form id="add-content-form">
                <h3 id="form-title">➕ افزودن محتوای جدید</h3>
                
                <div class="form-group">
                    <label>عنوان (اختیاری):</label>
                    <input type="text" id="input-title" placeholder="عنوان محتوا...">
                </div>

                <div class="form-group">
                    <label>متن محتوا: <span class="required">*</span></label>
                    <textarea id="input-text" rows="6" placeholder="متن کامل محتوا..." required></textarea>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label>دسته کنشگر: <span class="required">*</span></label>
                        <select id="input-persona" required>
                            <option value="">انتخاب کنید...</option>
                            ${this.config.personas.map(p => 
                                `<option value="${p.id}">${p.name}</option>`
                            ).join('')}
                        </select>
                    </div>

                    <div class="form-group">
                        <label>مخاطب: <span class="required">*</span></label>
                        <select id="input-audience" required>
                            <option value="">انتخاب کنید...</option>
                            ${this.config.audiences.map(a => 
                                `<option value="${a.id}">${a.name}</option>`
                            ).join('')}
                        </select>
                    </div>
                </div>

                <div class="form-group">
                    <label>حوزه‌های موضوعی: <span class="required">*</span></label>
                    <div class="checkbox-group" id="input-topics">
                        ${this.config.topics.map(t => `
                            <label class="checkbox-item">
                                <input type="checkbox" name="topics" value="${t.id}">
                                ${t.name}
                            </label>
                        `).join('')}
                    </div>
                </div>

                <div class="form-group">
                    <label class="checkbox-item">
                        <input type="checkbox" id="input-active" checked>
                        فعال باشد
                    </label>
                </div>

                <div class="form-actions">
                    <button type="submit" class="btn btn-primary" id="btn-submit">
                        ذخیره محتوا
                    </button>
                    <button type="button" class="btn btn-secondary" id="btn-cancel" style="display:none;">
                        انصراف
                    </button>
                </div>
            </form>
        `;
    },

    /**
     * نمایش لیست محتوا
     */
    renderContentList() {
        const container = document.getElementById('content-list');
        if (!container) return;

        let filtered = this.contents;

        if (this.currentFilter.persona) {
            filtered = filtered.filter(c => c.persona === this.currentFilter.persona);
        }
        if (this.currentFilter.topic) {
            filtered = filtered.filter(c => c.topics.includes(this.currentFilter.topic));
        }
        if (this.currentFilter.audience) {
            filtered = filtered.filter(c => c.audience === this.currentFilter.audience);
        }

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>هیچ محتوایی یافت نشد</p>
                </div>
            `;
            return;
        }

        container.innerHTML = filtered.map(content => this.renderContentCard(content)).join('');
    },

    /**
     * ساخت کارت محتوا
     */
    renderContentCard(content) {
        const personaName = APP.getNameById(this.config.personas, content.persona);
        const audienceName = APP.getNameById(this.config.audiences, content.audience);
        const topicNames = content.topics
            .map(t => APP.getNameById(this.config.topics, t))
            .join('، ');

        return `
            <div class="content-card ${content.is_active ? '' : 'inactive'}">
                <div class="card-header">
                    <h4>${content.title || 'بدون عنوان'}</h4>
                    <span class="status ${content.is_active ? 'active' : 'inactive'}">
                        ${content.is_active ? '✅ فعال' : '❌ غیرفعال'}
                    </span>
                </div>
                
                <div class="card-body">
                    <p class="content-text">${this.truncateText(content.text, 150)}</p>
                </div>
                
                <div class="card-meta">
                    <span><strong>دسته:</strong> ${personaName}</span>
                    <span><strong>موضوع:</strong> ${topicNames}</span>
                    <span><strong>مخاطب:</strong> ${audienceName}</span>
                    <span><strong>تاریخ:</strong> ${content.created_at}</span>
                </div>
                
                <div class="card-actions">
                    <button class="btn btn-sm btn-edit" data-id="${content.id}">
                        ✏️ ویرایش
                    </button>
                    <button class="btn btn-sm btn-toggle" data-id="${content.id}">
                        ${content.is_active ? '🔒 غیرفعال' : '🔓 فعال'}
                    </button>
                    <button class="btn btn-sm btn-delete" data-id="${content.id}">
                        🗑️ حذف
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * کوتاه کردن متن
     */
    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    },

    /**
     * اتصال رویدادها
     */
    bindEvents() {
        // فرم ارسال
        document.getElementById('add-content-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveContent();
        });

        // دکمه انصراف
        document.getElementById('btn-cancel')?.addEventListener('click', () => {
            this.resetForm();
        });

        // فیلترها
        document.getElementById('filter-persona')?.addEventListener('change', (e) => {
            this.currentFilter.persona = e.target.value;
            this.renderContentList();
        });
        document.getElementById('filter-topic')?.addEventListener('change', (e) => {
            this.currentFilter.topic = e.target.value;
            this.renderContentList();
        });
        document.getElementById('filter-audience')?.addEventListener('change', (e) => {
            this.currentFilter.audience = e.target.value;
            this.renderContentList();
        });

        // دکمه‌های کارت
        document.getElementById('content-list')?.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;

            const id = parseInt(btn.dataset.id);

            if (btn.classList.contains('btn-edit')) {
                this.editContent(id);
            } else if (btn.classList.contains('btn-toggle')) {
                this.toggleContent(id);
            } else if (btn.classList.contains('btn-delete')) {
                this.deleteContent(id);
            }
        });
    },

    /**
     * ذخیره محتوا
     */
    saveContent() {
        const title = document.getElementById('input-title').value.trim();
        const text = document.getElementById('input-text').value.trim();
        const persona = document.getElementById('input-persona').value;
        const audience = document.getElementById('input-audience').value;
        const isActive = document.getElementById('input-active').checked;

        const topicCheckboxes = document.querySelectorAll('input[name="topics"]:checked');
        const topics = Array.from(topicCheckboxes).map(cb => cb.value);

        if (!text) {
            APP.showToast('متن محتوا الزامی است', 'error');
            return;
        }
        if (!persona) {
            APP.showToast('دسته کنشگر را انتخاب کنید', 'error');
            return;
        }
        if (topics.length === 0) {
            APP.showToast('حداقل یک حوزه موضوعی انتخاب کنید', 'error');
            return;
        }
        if (!audience) {
            APP.showToast('مخاطب را انتخاب کنید', 'error');
            return;
        }

        if (this.editingId) {
            const index = this.contents.findIndex(c => c.id === this.editingId);
            if (index !== -1) {
                this.contents[index] = {
                    ...this.contents[index],
                    title,
                    text,
                    persona,
                    topics,
                    audience,
                    is_active: isActive
                };
            }
            APP.showToast('محتوا ویرایش شد ✅');
        } else {
            const newContent = {
                id: APP.generateId(this.contents),
                title,
                text,
                persona,
                topics,
                audience,
                is_active: isActive,
                created_at: APP.getTodayPersian()
            };
            this.contents.push(newContent);
            APP.showToast('محتوا اضافه شد ✅');
        }

        APP.saveContentsLocal(this.contents);
        this.renderContentList();
        this.updateStats();
        this.resetForm();
    },

    /**
     * به‌روزرسانی آمار
     */
    updateStats() {
        const stats = document.querySelector('.content-stats');
        if (stats) {
            stats.textContent = `${this.contents.length} محتوا`;
        }
    },

    /**
     * ویرایش محتوا
     */
    editContent(id) {
        const content = this.contents.find(c => c.id === id);
        if (!content) return;

        this.editingId = id;

        document.getElementById('input-title').value = content.title || '';
        document.getElementById('input-text').value = content.text;
        document.getElementById('input-persona').value = content.persona;
        document.getElementById('input-audience').value = content.audience;
        document.getElementById('input-active').checked = content.is_active;

        document.querySelectorAll('input[name="topics"]').forEach(cb => {
            cb.checked = content.topics.includes(cb.value);
        });

        document.getElementById('form-title').textContent = '✏️ ویرایش محتوا';
        document.getElementById('btn-submit').textContent = 'ذخیره تغییرات';
        document.getElementById('btn-cancel').style.display = 'inline-block';

        document.getElementById('content-form').scrollIntoView({ behavior: 'smooth' });
    },

    /**
     * فعال/غیرفعال کردن
     */
    toggleContent(id) {
        const content = this.contents.find(c => c.id === id);
        if (!content) return;

        content.is_active = !content.is_active;
        APP.saveContentsLocal(this.contents);
        this.renderContentList();
        APP.showToast(content.is_active ? 'محتوا فعال شد ✅' : 'محتوا غیرفعال شد');
    },

    /**
     * حذف محتوا
     */
    deleteContent(id) {
        if (!confirm('آیا از حذف این محتوا مطمئن هستید؟')) return;

        this.contents = this.contents.filter(c => c.id !== id);
        APP.saveContentsLocal(this.contents);
        this.renderContentList();
        this.updateStats();
        APP.showToast('محتوا حذف شد');
    },

    /**
     * ریست فرم
     */
    resetForm() {
        this.editingId = null;
        document.getElementById('add-content-form').reset();
        document.getElementById('form-title').textContent = '➕ افزودن محتوای جدید';
        document.getElementById('btn-submit').textContent = 'ذخیره محتوا';
        document.getElementById('btn-cancel').style.display = 'none';
    }
};

// راه‌اندازی
document.addEventListener('DOMContentLoaded', () => {
    AdminPanel.init();
});