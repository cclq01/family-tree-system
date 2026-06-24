/* ==================== 认证页 ==================== */
const AuthPage = {
  tab: 'login',

  render() {
    const page = document.getElementById('page-auth');
    const t = k => I18n.t(k);
    page.innerHTML = `
      <div class="auth-page">
        <div class="auth-card">
          <div class="auth-logo">
            <h1>🏠 ${t('app_name')}</h1>
            <p>数字化族谱管理平台</p>
          </div>
          <div class="auth-tabs">
            <button class="auth-tab ${this.tab === 'login' ? 'active' : ''}" onclick="AuthPage.switchTab('login')">${t('auth.login')}</button>
            <button class="auth-tab ${this.tab === 'register' ? 'active' : ''}" onclick="AuthPage.switchTab('register')">${t('auth.register')}</button>
          </div>
          ${this.tab === 'login' ? this._loginForm(t) : this._registerForm(t)}
        </div>
      </div>
    `;
  },

  _loginForm(t) {
    return `
      <form onsubmit="AuthPage.handleLogin(event)">
        <div class="form-group">
          <label class="form-label">${t('auth.username')}</label>
          <input class="form-input" name="username" type="text" placeholder="请输入用户名" required>
        </div>
        <div class="form-group">
          <label class="form-label">${t('auth.password')}</label>
          <input class="form-input" name="password" type="password" placeholder="请输入密码" required>
        </div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">${t('auth.login_btn')}</button>
        <p style="text-align:center;margin-top:var(--sp-md);font-size:0.85rem;color:var(--text-muted)">
          ${t('auth.no_account')} <a href="#" onclick="AuthPage.switchTab('register');return false">${t('auth.register')}</a>
        </p>
      </form>
    `;
  },

  _registerForm(t) {
    return `
      <form onsubmit="AuthPage.handleRegister(event)">
        <div class="form-group">
          <label class="form-label">${t('auth.username')}</label>
          <input class="form-input" name="username" type="text" placeholder="请设置用户名" required>
        </div>
        <div class="form-group">
          <label class="form-label">${t('auth.name')}</label>
          <input class="form-input" name="name" type="text" placeholder="请输入真实姓名" required>
        </div>
        <div class="form-group">
          <label class="form-label">手机号</label>
          <input class="form-input" name="phone" type="tel" placeholder="请输入手机号（选填）">
        </div>
        <div class="form-group">
          <label class="form-label">地址</label>
          <input class="form-input" name="address" type="text" placeholder="请输入地址（选填）">
        </div>
        <div class="form-group">
          <label class="form-label">${t('auth.password')}</label>
          <input class="form-input" name="password" type="password" placeholder="请设置密码（6位以上）" required minlength="6">
        </div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">${t('auth.reg_btn')}</button>
        <p style="text-align:center;margin-top:var(--sp-md);font-size:0.85rem;color:var(--text-muted)">
          ${t('auth.has_account')} <a href="#" onclick="AuthPage.switchTab('login');return false">${t('auth.login')}</a>
        </p>
        <p style="text-align:center;margin-top:var(--sp-sm);font-size:0.75rem;color:var(--text-muted)">
          注册后需要管理员审批才能登录，第一个注册的用户自动成为管理员
        </p>
      </form>
    `;
  },

  switchTab(tab) {
    this.tab = tab;
    this.render();
  },

  handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const result = Auth.login(form.username.value, form.password.value);
    if (result.success) {
      UI.toast('登录成功', 'success');
      document.getElementById('page-auth').classList.add('hidden');
      document.getElementById('app-shell').classList.remove('hidden');
      UI.renderNav();
      UI.renderUserBadge();
      Router.navigate('/dashboard');
    } else {
      UI.toast(result.error, 'error');
    }
  },

  handleRegister(e) {
    e.preventDefault();
    const form = e.target;
    const extra = {
      phone: form.phone?.value || '',
      address: form.address?.value || ''
    };
    const result = Auth.register(form.username.value, form.password.value, form.name.value, extra);
    if (result.success) {
      if (result.isFirstUser) {
        UI.toast('注册成功！您是第一个用户，已自动成为超级管理员', 'success');
      } else if (result.pending) {
        UI.toast('注册成功！请等待管理员审批后才能登录', 'info');
      }
      this.switchTab('login');
    } else {
      UI.toast(result.error, 'error');
    }
  }
};
