/* ==================== 设置页 ==================== */
const SettingsPage = {
  render() {
    const user = Auth.getUser();
    const currentLang = I18n.currentLang;
    const langs = I18n.getSupportedLangs();

    UI.setTitle(I18n.t('nav.settings'));
    UI.render(`
      <div style="max-width:640px">
        <!-- 个人信息 -->
        <div class="card" style="margin-bottom:var(--sp-lg)">
          <div class="card-header"><h3>个人信息</h3></div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label">用户名</label>
              <input class="form-input" value="${user?.username || ''}" disabled>
            </div>
            <div class="form-group">
              <label class="form-label">姓名</label>
              <input class="form-input" id="settings-name" value="${user?.name || ''}">
            </div>
            <button class="btn btn-primary btn-sm" onclick="SettingsPage.saveProfile()">保存修改</button>
          </div>
        </div>

        <!-- 语言设置 -->
        <div class="card" style="margin-bottom:var(--sp-lg)">
          <div class="card-header"><h3>${I18n.t('settings.language')}</h3></div>
          <div class="card-body">
            <div class="form-group">
              <select class="form-select" id="settings-lang" onchange="SettingsPage.changeLang(this.value)">
                ${langs.map(l => `<option value="${l.code}" ${l.code === currentLang ? 'selected' : ''}>${l.name}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <!-- 系统信息 -->
        <div class="card" style="margin-bottom:var(--sp-lg)">
          <div class="card-header"><h3>系统信息</h3></div>
          <div class="card-body" style="font-size:0.9rem;color:var(--text-secondary)">
            <div style="display:flex;justify-content:space-between;margin-bottom:var(--sp-sm)"><span>版本</span><span>1.0.0</span></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:var(--sp-sm)"><span>数据存储</span><span>浏览器本地存储</span></div>
            <div style="display:flex;justify-content:space-between"><span>角色</span><span class="tag tag-primary">${Auth.ROLES[user?.role]?.label || user?.role}</span></div>
          </div>
        </div>

        <!-- 数据管理 -->
        <div class="card">
          <div class="card-header"><h3>数据管理</h3></div>
          <div class="card-body">
            <p style="color:var(--text-secondary);font-size:0.85rem;margin-bottom:var(--sp-md)">清除数据将删除所有本地存储的族谱数据，此操作不可恢复。请先导出备份。</p>
            <button class="btn btn-danger btn-sm" onclick="SettingsPage.clearData()">清除所有本地数据</button>
          </div>
        </div>
      </div>
    `);
  },

  saveProfile() {
    const name = document.getElementById('settings-name')?.value?.trim();
    if (!name) { UI.toast('姓名不能为空', 'warning'); return; }
    Store.update('ft_users', users => {
      const u = users.find(u => u.id === Auth.currentUser?.id);
      if (u) u.name = name;
    });
    Auth.currentUser.name = name;
    localStorage.setItem('ft_current_user', JSON.stringify(Auth.currentUser));
    UI.renderUserBadge();
    UI.toast('保存成功', 'success');
  },

  changeLang(lang) {
    I18n.setLang(lang);
    UI.renderNav();
    this.render();
    UI.toast('语言已切换', 'success');
  },

  async clearData() {
    const ok = await UI.confirm('确定清除所有本地数据？此操作不可恢复！');
    if (ok) {
      localStorage.clear();
      Store.bustAll();
      Auth.logout();
      location.reload();
    }
  }
};
