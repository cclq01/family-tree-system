/* ==================== 版本管理系统 ==================== */
const VersionManager = {
  // 添加版本记录
  addVersion(treeId, description, userId) {
    const versions = Store.get('ft_versions') || {};
    if (!versions[treeId]) versions[treeId] = [];

    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree) return;

    const snapshot = JSON.parse(JSON.stringify(tree.members || []));

    versions[treeId].unshift({
      id: Store.genId(),
      description,
      userId,
      timestamp: Date.now(),
      snapshot,
      memberCount: snapshot.length
    });

    // 保留最多100个版本
    if (versions[treeId].length > 100) {
      versions[treeId] = versions[treeId].slice(0, 100);
    }

    Store.set('ft_versions', versions);
  },

  // 获取版本列表
  getVersions(treeId) {
    const versions = Store.get('ft_versions') || {};
    return versions[treeId] || [];
  },

  // 回滚到指定版本
  rollback(treeId, versionId) {
    const versions = Store.get('ft_versions') || {};
    const versionList = versions[treeId] || [];
    const version = versionList.find(v => v.id === versionId);
    if (!version) return false;

    // 先保存当前状态为新版本（撤销前的快照）
    this.addVersion(treeId, `回滚前自动备份`, Auth.getUser()?.id);

    // 恢复
    Store.update('ft_trees', trees => {
      const tree = trees.find(t => t.id === treeId);
      if (!tree) return;
      tree.members = JSON.parse(JSON.stringify(version.snapshot));
      tree.updatedAt = Date.now();
    });

    // 记录回滚操作
    this.addVersion(treeId, `回滚到版本 ${version.description}`, Auth.getUser()?.id);
    return true;
  },

  // 单步撤销（撤销最近一次修改）
  undo(treeId) {
    const versions = this.getVersions(treeId);
    if (versions.length < 2) return false;
    // 跳过当前版本，回滚到第二个版本
    return this.rollback(treeId, versions[1].id);
  },

  // 获取版本详情
  getVersionDetail(treeId, versionId) {
    const versions = this.getVersions(treeId);
    return versions.find(v => v.id === versionId);
  },

  // 比较两个版本
  diff(treeId, versionId1, versionId2) {
    const v1 = this.getVersionDetail(treeId, versionId1);
    const v2 = this.getVersionDetail(treeId, versionId2);
    if (!v1 || !v2) return null;

    const map1 = new Map(v1.snapshot.map(m => [m.id, m]));
    const map2 = new Map(v2.snapshot.map(m => [m.id, m]));

    const added = [], removed = [], modified = [];

    for (const [id, m] of map2) {
      if (!map1.has(id)) { added.push(m); continue; }
      const old = map1.get(id);
      if (JSON.stringify(old) !== JSON.stringify(m)) modified.push({ old, new: m });
    }
    for (const [id, m] of map1) {
      if (!map2.has(id)) removed.push(m);
    }

    return { added, removed, modified };
  }
};
