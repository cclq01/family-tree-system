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
            <div class="form-group">
              <label class="form-label">手机号</label>
              <input class="form-input" id="settings-phone" value="${user?.phone || ''}" placeholder="请输入手机号">
            </div>
            <div class="form-group">
              <label class="form-label">地址</label>
              <input class="form-input" id="settings-address" value="${user?.address || ''}" placeholder="请输入地址">
            </div>
            <div class="form-group">
              <label class="form-label">个人简介</label>
              <textarea class="form-textarea" id="settings-bio" placeholder="介绍一下自己...">${user?.bio || ''}</textarea>
            </div>
            <button class="btn btn-primary btn-sm" onclick="SettingsPage.saveProfile()">保存修改</button>
          </div>
        </div>

        <!-- 修改密码 -->
        <div class="card" style="margin-bottom:var(--sp-lg)">
          <div class="card-header"><h3>修改密码</h3></div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label">原密码</label>
              <input class="form-input" id="settings-old-pwd" type="password" placeholder="请输入原密码">
            </div>
            <div class="form-group">
              <label class="form-label">新密码</label>
              <input class="form-input" id="settings-new-pwd" type="password" placeholder="请输入新密码（6位以上）">
            </div>
            <div class="form-group">
              <label class="form-label">确认新密码</label>
              <input class="form-input" id="settings-confirm-pwd" type="password" placeholder="请再次输入新密码">
            </div>
            <button class="btn btn-primary btn-sm" onclick="SettingsPage.changePassword()">修改密码</button>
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
    const phone = document.getElementById('settings-phone')?.value?.trim();
    const address = document.getElementById('settings-address')?.value?.trim();
    const bio = document.getElementById('settings-bio')?.value?.trim();
    if (!name) { UI.toast('姓名不能为空', 'warning'); return; }

    const result = Auth.updateProfile({ name, phone, address, bio });
    if (result.success) {
      UI.renderUserBadge();
      UI.toast('保存成功', 'success');
    } else {
      UI.toast(result.error, 'error');
    }
  },

  changePassword() {
    const oldPwd = document.getElementById('settings-old-pwd')?.value;
    const newPwd = document.getElementById('settings-new-pwd')?.value;
    const confirmPwd = document.getElementById('settings-confirm-pwd')?.value;

    if (!oldPwd) { UI.toast('请输入原密码', 'warning'); return; }
    if (!newPwd) { UI.toast('请输入新密码', 'warning'); return; }
    if (newPwd !== confirmPwd) { UI.toast('两次输入的新密码不一致', 'warning'); return; }

    const result = Auth.changePassword(oldPwd, newPwd);
    if (result.success) {
      UI.toast('密码修改成功', 'success');
      document.getElementById('settings-old-pwd').value = '';
      document.getElementById('settings-new-pwd').value = '';
      document.getElementById('settings-confirm-pwd').value = '';
    } else {
      UI.toast(result.error, 'error');
    }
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
