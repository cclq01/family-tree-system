/* ==================== 路由系统 ==================== */
const Router = {
  routes: {},
  currentRoute: null,
  params: {},

  register(path, handler) {
    this.routes[path] = handler;
  },

  navigate(path) {
    window.location.hash = '#' + path;
  },

  _resolve() {
    const hash = window.location.hash.slice(1) || '/dashboard';
    const parts = hash.split('/').filter(Boolean);
    const route = '/' + (parts[0] || 'dashboard');
    this.params = {};
    if (parts[1]) this.params.id = parts[1];
    if (parts[2]) this.params.sub = parts[2];
    return route;
  },

  handleRoute() {
    const route = this._resolve();
    this.currentRoute = route;

    // 检查登录
    if (!Auth.isLoggedIn() && route !== '/auth') {
      this.navigate('/auth');
      return;
    }
    if (Auth.isLoggedIn() && route === '/auth') {
      this.navigate('/dashboard');
      return;
    }

    const handler = this.routes[route];
    if (handler) {
      handler(this.params);
    } else {
      this.navigate('/dashboard');
    }

    // 更新导航高亮
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.route === route);
    });
  },

  init() {
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  }
};
