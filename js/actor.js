/**
 * ==========================================
 * MASHE MVP - Actor Dashboard (v3)
 * با فیلتر، جستجو و اشتراک‌گذاری
 * ==========================================
 */

const ActorPanel = {
    config: null,
    contents: [],
    currentActor: null,
    STORAGE_KEY: 'mashe_actor_profile',
    
    // فیلترها
    filters: {
        topic: '',
        search: ''
    },

    /**
     * راه‌اندازی اولیه
     */
    async init() {
        this.config = await APP.getConfig();
        if (!this.config) {
            this.showError('خطا در بارگذاری تنظیمات');
            return;
        }

        this.contents = APP.getContentsLocal() || await APP.getContents();
        this.currentActor = this.getStoredProfile();

        if (this.currentActor) {
            this.renderDashboard();
        } else {
            this.renderRegistrationForm();
        }
    },

    /**
     * خواندن پروفایل از localStorage
     */
    getStoredProfile() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : null;
    },

    /**
     * ذخیره پروفایل در localStorage
     */
    saveProfile(profile) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(profile));
    },

    /**
     * حذف پروفایل
     */
    clearProfile() {
        localStorage.removeItem(this.STORAGE_KEY);
        this.currentActor = null;
    },

    /**
     * نمایش فرم ثبت‌نام
     */
    renderRegistrationForm() {
        const container = document.getElementById('main-content');
        if (!container) return;

        container.innerHTML = `
            <section class="section registration-section">
                <div class="registration-header">
                    <h2>👤 ثبت‌نام کنشگر</h2>
                    <p>لطفاً اطلاعات خود را وارد کنید تا محتوای متناسب با شما نمایش داده شود.</p>
                </div>

                <form id="registration-form" class="registration-form">
                    <div class="form-group">
                        <label>نام شما: <span class="required">*</span></label>
                        <input type="text" id="reg-name" placeholder="نام و نام خانوادگی..." required>
                    </div>

                    <div class="form-group">
                        <label>دسته کنشگری شما: <span class="required">*</span></label>
                        <select id="reg-persona" required>
                            <option value="">انتخاب کنید...</option>
                            ${this.config.personas.map(p => 
                                `<option value="${p.id}">${p.name}</option>`
                            ).join('')}
                        </select>
                        <small class="form-hint">نقش اصلی شما در فضای مجازی چیست؟</small>
                    </div>

                    <div class="form-group">
                        <label>حوزه‌های فعالیت شما: <span class="required">*</span></label>
                        <div class="checkbox-group" id="reg-topics">
                            ${this.config.topics.map(t => `
                                <label class="checkbox-item">
                                    <input type="checkbox" name="topics" value="${t.id}">
                                    ${t.name}
                                </label>
                            `).join('')}
                        </div>
                        <small class="form-hint">حداقل یک حوزه انتخاب کنید</small>
                    </div>

                    <div class="form-group">
                        <label>مخاطب اصلی شما: <span class="required">*</span></label>
                        <select id="reg-audience" required>
                            <option value="">انتخاب کنید...</option>
                            ${this.config.audiences.map(a => 
                                `<option value="${a.id}">${a.name}</option>`
                            ).join('')}
                        </select>
                        <small class="form-hint">محتوای شما بیشتر برای چه کسانی است؟</small>
                    </div>

                    <div class="form-group">
                        <label>پلتفرم‌های فعالیت (اختیاری):</label>
                        <div class="checkbox-group">
                            <label class="checkbox-item">
                                <input type="checkbox" name="platforms" value="ایتا"> ایتا
                            </label>
                            <label class="checkbox-item">
                                <input type="checkbox" name="platforms" value="روبیکا"> روبیکا
                            </label>
                            <label class="checkbox-item">
                                <input type="checkbox" name="platforms" value="بله"> بله
                            </label>
                            <label class="checkbox-item">
                                <input type="checkbox" name="platforms" value="سروش"> سروش
                            </label>
                            <label class="checkbox-item">
                                <input type="checkbox" name="platforms" value="اینستاگرام"> اینستاگرام
                            </label>
                            <label class="checkbox-item">
                                <input type="checkbox" name="platforms" value="تلگرام"> تلگرام
                            </label>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary btn-lg">
                            ✅ ثبت‌نام و مشاهده محتوا
                        </button>
                    </div>
                </form>
            </section>
        `;

        document.getElementById('registration-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegistration();
        });
    },

    /**
     * پردازش ثبت‌نام
     */
    handleRegistration() {
        const name = document.getElementById('reg-name').value.trim();
        const persona = document.getElementById('reg-persona').value;
        const audience = document.getElementById('reg-audience').value;

        const topicCheckboxes = document.querySelectorAll('input[name="topics"]:checked');
        const topics = Array.from(topicCheckboxes).map(cb => cb.value);

        const platformCheckboxes = document.querySelectorAll('input[name="platforms"]:checked');
        const platforms = Array.from(platformCheckboxes).map(cb => cb.value);

        if (!name) {
            APP.showToast('لطفاً نام خود را وارد کنید', 'error');
            return;
        }
        if (!persona) {
            APP.showToast('لطفاً دسته کنشگری خود را انتخاب کنید', 'error');
            return;
        }
        if (topics.length === 0) {
            APP.showToast('لطفاً حداقل یک حوزه فعالیت انتخاب کنید', 'error');
            return;
        }
        if (!audience) {
            APP.showToast('لطفاً مخاطب اصلی خود را انتخاب کنید', 'error');
            return;
        }

        const profile = {
            id: Date.now(),
            name,
            persona,
            topics,
            audience,
            platforms,
            registered_at: APP.getTodayPersian()
        };

        this.saveProfile(profile);
        this.currentActor = profile;

        APP.showToast('ثبت‌نام با موفقیت انجام شد ✅');
        this.renderDashboard();
    },

    /**
     * نمایش داشبورد کامل
     */
    renderDashboard() {
        const container = document.getElementById('main-content');
        if (!container) return;

        container.innerHTML = `
            <!-- پروفایل کنشگر -->
            <section class="section profile-section">
                <div id="actor-profile"></div>
            </section>

            <!-- فیلتر و جستجو -->
            <section class="section filter-section">
                <div class="search-filter-bar">
                    <!-- جستجو -->
                    <div class="search-box">
                        <span class="search-icon">🔍</span>
                        <input 
                            type="text" 
                            id="search-input" 
                            placeholder="جستجو در محتوا..."
                            autocomplete="off"
                        >
                        <button type="button" id="clear-search" class="clear-btn" style="display:none;">✕</button>
                    </div>

                    <!-- فیلتر موضوعی -->
                    <div class="topic-filter">
                        <label>فیلتر موضوع:</label>
                        <select id="topic-filter">
                            <option value="">همه موضوعات</option>
                            ${this.currentActor.topics.map(t => {
                                const topic = this.config.topics.find(x => x.id === t);
                                return topic ? `<option value="${t}">${topic.name}</option>` : '';
                            }).join('')}
                        </select>
                    </div>
                </div>
            </section>

            <!-- محتوای مرتبط -->
            <section class="section">
                <div id="relevant-contents">
                    <div class="loading">در حال بارگذاری محتوا...</div>
                </div>
            </section>
        `;

        this.renderActorProfile();
        this.renderRelevantContents();
        this.bindDashboardEvents();
    },

    /**
     * نمایش پروفایل کنشگر
     */
    renderActorProfile() {
        const container = document.getElementById('actor-profile');
        if (!container || !this.currentActor) return;

        const personaName = APP.getNameById(this.config.personas, this.currentActor.persona);
        const audienceName = APP.getNameById(this.config.audiences, this.currentActor.audience);
        const topicNames = this.currentActor.topics
            .map(t => APP.getNameById(this.config.topics, t))
            .join('، ');

        container.innerHTML = `
            <div class="profile-card">
                <div class="profile-header">
                    <div class="profile-avatar">👤</div>
                    <div class="profile-title">
                        <h3>${this.currentActor.name}</h3>
                        <span class="profile-badge">${personaName}</span>
                    </div>
                    <button class="btn btn-secondary btn-sm" id="btn-edit-profile">
                        ✏️ ویرایش
                    </button>
                </div>
                
                <div class="profile-details">
                    <div class="profile-item">
                        <span class="profile-label">🎯 حوزه‌ها:</span>
                        <span class="profile-value">${topicNames}</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">👥 مخاطب:</span>
                        <span class="profile-value">${audienceName}</span>
                    </div>
                    ${this.currentActor.platforms && this.currentActor.platforms.length > 0 ? `
                    <div class="profile-item">
                        <span class="profile-label">📱 پلتفرم‌ها:</span>
                        <span class="profile-value">${this.currentActor.platforms.join('، ')}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
    },

    /**
     * فیلتر کردن محتوا
     */
    getFilteredContents() {
        let filtered = this.contents.filter(c => 
            c.is_active &&
            c.persona === this.currentActor.persona &&
            c.audience === this.currentActor.audience &&
            c.topics.some(t => this.currentActor.topics.includes(t))
        );

        // فیلتر موضوعی
        if (this.filters.topic) {
            filtered = filtered.filter(c => c.topics.includes(this.filters.topic));
        }

        // جستجو
        if (this.filters.search) {
            const searchTerm = this.filters.search.toLowerCase();
            filtered = filtered.filter(c => 
                (c.title && c.title.toLowerCase().includes(searchTerm)) ||
                c.text.toLowerCase().includes(searchTerm)
            );
        }

        return filtered;
    },

    /**
     * نمایش محتوای مرتبط
     */
    renderRelevantContents() {
        const container = document.getElementById('relevant-contents');
        if (!container || !this.currentActor) return;

        const relevant = this.getFilteredContents();

        if (relevant.length === 0) {
            const hasFilters = this.filters.topic || this.filters.search;
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">${hasFilters ? '🔍' : '📭'}</div>
                    <h3>${hasFilters ? 'نتیجه‌ای یافت نشد' : 'محتوایی یافت نشد'}</h3>
                    <p>${hasFilters ? 'فیلترها را تغییر دهید یا جستجوی دیگری انجام دهید.' : 'در حال حاضر محتوای متناسب با پروفایل شما وجود ندارد.'}</p>
                    ${hasFilters ? `<button class="btn btn-secondary" id="clear-filters">پاک کردن فیلترها</button>` : ''}
                </div>
            `;

            document.getElementById('clear-filters')?.addEventListener('click', () => {
                this.clearAllFilters();
            });
            return;
        }

        container.innerHTML = `
            <div class="contents-header">
                <h3>📝 محتوای پیشنهادی</h3>
                <span class="content-count">${relevant.length} محتوا</span>
            </div>
            <div class="content-grid">
                ${relevant.map(content => this.renderContentCard(content)).join('')}
            </div>
        `;
    },

    /**
     * ساخت کارت محتوا
     */
    renderContentCard(content) {
        const topicNames = content.topics
            .map(t => APP.getNameById(this.config.topics, t))
            .join('، ');

        // هایلایت کردن متن جستجو
        let displayText = this.formatText(content.text);
        let displayTitle = content.title || '';
        
        if (this.filters.search) {
            displayText = this.highlightSearch(displayText, this.filters.search);
            displayTitle = this.highlightSearch(displayTitle, this.filters.search);
        }

        return `
            <div class="content-card">
                ${displayTitle ? `<h4 class="card-title">${displayTitle}</h4>` : ''}
                
                <div class="content-text-full" id="content-${content.id}" data-raw="${this.escapeAttr(content.text)}">
                    ${displayText}
                </div>
                
                <div class="card-meta">
                    <span class="meta-item">
                        <span class="meta-icon">📂</span>
                        ${topicNames}
                    </span>
                    <span class="meta-item">
                        <span class="meta-icon">📅</span>
                        ${content.created_at}
                    </span>
                </div>
                
                <div class="card-actions">
                    <button class="btn btn-primary btn-copy" data-id="${content.id}">
                        📋 کپی
                    </button>
                    <button class="btn btn-success btn-share" data-id="${content.id}" data-title="${this.escapeAttr(content.title || 'محتوای ماشه')}">
                        📤 اشتراک‌گذاری
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Escape برای attribute
     */
    escapeAttr(text) {
        if (!text) return '';
        return text.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    /**
     * فرمت‌دهی متن
     */
    formatText(text) {
        return text.replace(/\n/g, '<br>');
    },

    /**
     * هایلایت کردن متن جستجو
     */
    highlightSearch(text, search) {
        if (!search) return text;
        const regex = new RegExp(`(${this.escapeRegex(search)})`, 'gi');
        return text.replace(regex, '<mark class="search-highlight">$1</mark>');
    },

    /**
     * Escape regex characters
     */
    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    },

    /**
     * پاک کردن همه فیلترها
     */
    clearAllFilters() {
        this.filters.topic = '';
        this.filters.search = '';
        
        document.getElementById('search-input').value = '';
        document.getElementById('topic-filter').value = '';
        document.getElementById('clear-search').style.display = 'none';
        
        this.renderRelevantContents();
    },

    /**
     * اشتراک‌گذاری محتوا
     */
    async shareContent(contentId, title) {
        const contentEl = document.getElementById(`content-${contentId}`);
        if (!contentEl) return;

        const text = contentEl.dataset.raw || contentEl.innerText;
        const shareData = {
            title: title,
            text: text,
            url: window.location.href
        };

        // بررسی پشتیبانی Web Share API
        if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData);
                APP.showToast('اشتراک‌گذاری انجام شد ✅');
            } catch (err) {
                if (err.name !== 'AbortError') {
                    this.showShareModal(text, title);
                }
            }
        } else {
            this.showShareModal(text, title);
        }
    },

    /**
     * نمایش مودال اشتراک‌گذاری
     */
    showShareModal(text, title) {
        // حذف مودال قبلی
        document.getElementById('share-modal')?.remove();

        const modal = document.createElement('div');
        modal.id = 'share-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>📤 اشتراک‌گذاری محتوا</h3>
                    <button class="modal-close" id="close-modal">✕</button>
                </div>
                
                <div class="modal-body">
                    <div class="share-preview">
                        <p>${text.substring(0, 200)}${text.length > 200 ? '...' : ''}</p>
                    </div>

                    <div class="share-options">
                        <button class="share-btn whatsapp" data-platform="whatsapp">
                            <span>واتساپ</span>
                        </button>
                        <button class="share-btn telegram" data-platform="telegram">
                            <span>تلگرام</span>
                        </button>
                        <button class="share-btn twitter" data-platform="twitter">
                            <span>توییتر</span>
                        </button>
                        <button class="share-btn copy-link" data-platform="copy">
                            <span>📋 کپی متن</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // رویدادها
        document.getElementById('close-modal').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });

        modal.querySelectorAll('.share-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const platform = btn.dataset.platform;
                this.handleShare(platform, text, title);
                modal.remove();
            });
        });

        // نمایش با انیمیشن
        requestAnimationFrame(() => {
            modal.classList.add('show');
        });
    },

    /**
     * پردازش اشتراک‌گذاری
     */
    async handleShare(platform, text, title) {
        const encodedText = encodeURIComponent(text);
        const encodedTitle = encodeURIComponent(title);

        switch (platform) {
            case 'whatsapp':
                window.open(`https://wa.me/?text=${encodedText}`, '_blank');
                break;
            case 'telegram':
                window.open(`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodedText}`, '_blank');
                break;
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?text=${encodedText.substring(0, 280)}`, '_blank');
                break;
            case 'copy':
                const success = await APP.copyToClipboard(text);
                if (success) {
                    APP.showToast('متن کپی شد ✅');
                } else {
                    APP.showToast('خطا در کپی', 'error');
                }
                break;
        }
    },

    /**
     * اتصال رویدادهای داشبورد
     */
    bindDashboardEvents() {
        // ویرایش پروفایل
        document.getElementById('btn-edit-profile')?.addEventListener('click', () => {
            if (confirm('آیا می‌خواهید پروفایل خود را ویرایش کنید؟')) {
                this.clearProfile();
                this.renderRegistrationForm();
            }
        });

        // جستجو
        const searchInput = document.getElementById('search-input');
        const clearSearch = document.getElementById('clear-search');
        let searchTimeout;

        searchInput?.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            const value = e.target.value.trim();
            
            clearSearch.style.display = value ? 'block' : 'none';
            
            searchTimeout = setTimeout(() => {
                this.filters.search = value;
                this.renderRelevantContents();
            }, 300);
        });

        clearSearch?.addEventListener('click', () => {
            searchInput.value = '';
            clearSearch.style.display = 'none';
            this.filters.search = '';
            this.renderRelevantContents();
        });

        // فیلتر موضوعی
        document.getElementById('topic-filter')?.addEventListener('change', (e) => {
            this.filters.topic = e.target.value;
            this.renderRelevantContents();
        });

        // دکمه‌های کارت
        document.getElementById('relevant-contents')?.addEventListener('click', async (e) => {
            const copyBtn = e.target.closest('.btn-copy');
            const shareBtn = e.target.closest('.btn-share');

            if (copyBtn) {
                const contentId = copyBtn.dataset.id;
                const contentEl = document.getElementById(`content-${contentId}`);
                
                if (contentEl) {
                    const text = contentEl.dataset.raw || contentEl.innerText;
                    const success = await APP.copyToClipboard(text);
                    
                    if (success) {
                        APP.showToast('محتوا کپی شد ✅');
                        copyBtn.innerHTML = '✅ کپی شد';
                        setTimeout(() => {
                            copyBtn.innerHTML = '📋 کپی';
                        }, 2000);
                    }
                }
            }

            if (shareBtn) {
                const contentId = shareBtn.dataset.id;
                const title = shareBtn.dataset.title;
                this.shareContent(contentId, title);
            }
        });
    },

    /**
     * نمایش خطا
     */
    showError(message) {
        const container = document.getElementById('main-content');
        if (container) {
            container.innerHTML = `
                <div class="error-state">
                    <p>❌ ${message}</p>
                </div>
            `;
        }
    }
};

// راه‌اندازی
document.addEventListener('DOMContentLoaded', () => {
    ActorPanel.init();
});