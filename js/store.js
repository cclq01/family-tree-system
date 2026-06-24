/* ==================== 数据存储层 ==================== */
const Store = {
  _cache: {},

  // 初始化默认数据
  init() {
    if (!localStorage.getItem('ft_users')) {
      this.set('ft_users', [
        { id: 'admin', username: 'admin', password: this._hash('admin123'), name: '超级管理员', role: 'super_admin', status: 'approved', avatar: '👤', phone: '', address: '', bio: '', createdAt: Date.now() }
      ]);
    }
    if (!localStorage.getItem('ft_trees')) this.set('ft_trees', []);
    if (!localStorage.getItem('ft_moments')) this.set('ft_moments', []);
    if (!localStorage.getItem('ft_messages')) this.set('ft_messages', {});
    if (!localStorage.getItem('ft_activities')) this.set('ft_activities', []);
    if (!localStorage.getItem('ft_memorials')) this.set('ft_memorials', []);
    if (!localStorage.getItem('ft_honors')) this.set('ft_honors', []);
    if (!localStorage.getItem('ft_notifications')) this.set('ft_notifications', []);
    if (!localStorage.getItem('ft_versions')) this.set('ft_versions', {});
  },

  get(key) {
    if (this._cache[key]) return this._cache[key];
    try {
      const data = JSON.parse(localStorage.getItem(key));
      this._cache[key] = data;
      return data;
    } catch { return null; }
  },

  set(key, value) {
    this._cache[key] = value;
    localStorage.setItem(key, JSON.stringify(value));
  },

  update(key, fn) {
    const data = this.get(key);
    const result = fn(data);
    this.set(key, result !== undefined ? result : data);
  },

  _hash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return 'h_' + Math.abs(hash).toString(36);
  },

  genId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
  },

  // 清除缓存
  bust(key) { delete this._cache[key]; },
  bustAll() { this._cache = {}; }
};
