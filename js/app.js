/* ==================== 主应用入口 ==================== */
const App = {
  init() {
    // 初始化存储
    Store.init();
    I18n.init();
    Auth.init();

    // 注册路由
    Router.register('/auth', () => AuthPage.render());
    Router.register('/dashboard', () => DashboardPage.render());
    Router.register('/tree', params => TreeEditorPage.render(params));
    Router.register('/permissions', () => PermissionsPage.render());
    Router.register('/versions', () => VersionsPage.render());
    Router.register('/moments', () => MomentsPage.render());
    Router.register('/chat', () => ChatPage.render());
    Router.register('/activities', () => ActivitiesPage.render());
    Router.register('/memorial', () => MemorialPage.render());
    Router.register('/honors', () => HonorsPage.render());
    Router.register('/ai-tools', () => AIToolsPage.render());
    Router.register('/export', () => ExportPage.render());
    Router.register('/settings', () => SettingsPage.render());

    // 绑定事件
    document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('collapsed');
    });
    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });
    document.getElementById('btn-logout')?.addEventListener('click', () => {
      Auth.logout();
      document.getElementById('app-shell').classList.add('hidden');
      document.getElementById('page-auth').classList.remove('hidden');
      Router.navigate('/auth');
      UI.toast('已退出登录', 'info');
    });

    // 检查登录状态
    if (Auth.isLoggedIn()) {
      document.getElementById('page-auth').classList.add('hidden');
      document.getElementById('app-shell').classList.remove('hidden');
      UI.renderNav();
      UI.renderUserBadge();
    } else {
      document.getElementById('app-shell').classList.add('hidden');
      document.getElementById('page-auth').classList.remove('hidden');
    }

    // 启动路由
    Router.init();
  }
};

// 启动
document.addEventListener('DOMContentLoaded', () => App.init());
