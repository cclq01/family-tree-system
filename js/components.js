/* ==================== UI组件库 ==================== */
const UI = {
  // Toast通知
  toast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span><button class="toast-close" onclick="this.parentElement.remove()">×</button>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
  },

  // 模态框
  modal({ title, body, footer, size = 'md', onClose }) {
    const sizes = { sm: '400px', md: '560px', lg: '720px', xl: '900px' };
    const overlay = document.getElementById('modal-overlay');
    const box = document.getElementById('modal-box');
    box.style.maxWidth = sizes[size] || sizes.md;
    box.innerHTML = `
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="icon-btn modal-close-btn">✕</button>
      </div>
      <div class="modal-body">${body}</div>
      ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
    `;
    overlay.classList.remove('hidden');
    const close = () => { overlay.classList.add('hidden'); onClose?.(); };
    box.querySelector('.modal-close-btn').onclick = close;
    overlay.onclick = e => { if (e.target === overlay) close(); };
    return { close, el: box };
  },

  closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
  },

  // 确认框
  confirm(message, title = '确认') {
    return new Promise(resolve => {
      const { close } = this.modal({
        title,
        body: `<p>${message}</p>`,
        footer: `
          <button class="btn btn-outline modal-cancel">取消</button>
          <button class="btn btn-primary modal-ok">确认</button>
        `,
        size: 'sm'
      });
      document.querySelector('.modal-cancel').onclick = () => { close(); resolve(false); };
      document.querySelector('.modal-ok').onclick = () => { close(); resolve(true); };
    });
  },

  // 表单模态框
  formModal({ title, fields, values = {}, onSubmit, size = 'md' }) {
    const body = fields.map(f => {
      const val = values[f.name] ?? '';
      if (f.type === 'select') {
        const opts = f.options.map(o => `<option value="${o.value}" ${o.value === val ? 'selected' : ''}>${o.label}</option>`).join('');
        return `<div class="form-group"><label class="form-label">${f.label}</label><select class="form-select" name="${f.name}">${opts}</select>${f.hint ? `<div class="form-hint">${f.hint}</div>` : ''}</div>`;
      }
      if (f.type === 'textarea') {
        return `<div class="form-group"><label class="form-label">${f.label}</label><textarea class="form-textarea" name="${f.name}" placeholder="${f.placeholder || ''}">${val}</textarea>${f.hint ? `<div class="form-hint">${f.hint}</div>` : ''}</div>`;
      }
      return `<div class="form-group"><label class="form-label">${f.label}</label><input class="form-input" name="${f.name}" type="${f.type || 'text'}" value="${val}" placeholder="${f.placeholder || ''}">${f.hint ? `<div class="form-hint">${f.hint}</div>` : ''}</div>`;
    }).join('');

    const { close, el } = this.modal({
      title,
      body: `<form id="modal-form">${body}</form>`,
      footer: `<button class="btn btn-outline modal-cancel">取消</button><button class="btn btn-primary modal-submit">确认</button>`,
      size
    });

    el.querySelector('.modal-cancel').onclick = () => close();
    el.querySelector('.modal-submit').onclick = () => {
      const form = el.querySelector('#modal-form');
      const data = {};
      fields.forEach(f => {
        const input = form.querySelector(`[name="${f.name}"]`);
        data[f.name] = input?.value || '';
      });
      onSubmit(data, close);
    };
    return { close, el };
  },

  // 渲染导航
  renderNav() {
    const nav = document.getElementById('main-nav');
    const t = key => I18n.t(key);
    const groups = [
      { key: 'main', items: [
        { route: '/dashboard', icon: '🏠', label: t('nav.dashboard') },
        { route: '/tree', icon: '🌳', label: t('nav.tree') },
        { route: '/permissions', icon: '🔐', label: t('nav.permissions') },
        { route: '/versions', icon: '📋', label: t('nav.versions') },
      ]},
      { key: 'social', items: [
        { route: '/moments', icon: '📱', label: t('nav.moments') },
        { route: '/chat', icon: '💬', label: t('nav.chat') },
      ]},
      { key: 'culture', items: [
        { route: '/activities', icon: '🎉', label: t('nav.activities') },
        { route: '/memorial', icon: '🕯️', label: t('nav.memorial') },
        { route: '/honors', icon: '🏆', label: t('nav.honors') },
      ]},
      { key: 'tools', items: [
        { route: '/ai-tools', icon: '🤖', label: t('nav.ai_tools') },
        { route: '/export', icon: '📦', label: t('nav.export') },
        { route: '/settings', icon: '⚙️', label: t('nav.settings') },
      ]},
      ...(Auth.isSuperAdmin() ? [{ key: 'admin', items: [
        { route: '/admin/users', icon: '👥', label: '用户管理' },
      ]}] : []),
    ];

    nav.innerHTML = groups.map(g => `
      <div class="nav-group">
        <div class="nav-group-title">${t('groups.' + g.key)}</div>
        ${g.items.map(item => `
          <button class="nav-item" data-route="${item.route}" onclick="Router.navigate('${item.route}')">
            <span class="nav-icon">${item.icon}</span>
            <span class="nav-label">${item.label}</span>
          </button>
        `).join('')}
      </div>
    `).join('');
  },

  // 渲染顶部栏
  setTitle(title) {
    document.getElementById('page-title').textContent = title;
  },

  // 渲染页面容器
  render(html) {
    document.getElementById('page-container').innerHTML = html;
  },

  // 用户徽章
  renderUserBadge() {
    const user = Auth.getUser();
    const badge = document.getElementById('user-badge');
    if (user) {
      badge.innerHTML = `<div class="user-avatar-sm">${user.avatar || '👤'}</div><span class="user-name">${user.name}</span>`;
    }
  },

  // 通用列表渲染
  renderList(items, renderItem, emptyText = '暂无数据') {
    if (!items?.length) {
      return `<div class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">${emptyText}</div></div>`;
    }
    return items.map(renderItem).join('');
  },

  // 格式化时间
  formatTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
    if (diff < 604800000) return Math.floor(diff / 86400000) + '天前';
    return d.toLocaleDateString('zh-CN');
  },

  formatDate(ts) {
    if (!ts) return '';
    return new Date(ts).toLocaleDateString('zh-CN');
  }
};
