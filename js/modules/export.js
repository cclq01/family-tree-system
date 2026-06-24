/* ==================== 导出备份模块 ==================== */
const ExportManager = {
  // 导出JSON完整备份
  exportJSON(treeId) {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree) return;

    const versions = (Store.get('ft_versions') || {})[treeId] || [];
    const moments = (Store.get('ft_moments') || []).filter(m => m.treeId === treeId);
    const activities = (Store.get('ft_activities') || []).filter(a => a.treeId === treeId);
    const memorials = (Store.get('ft_memorials') || []).filter(m => m.treeId === treeId);
    const honors = (Store.get('ft_honors') || []).filter(h => h.treeId === treeId);
    const messages = Store.get('ft_messages') || {};

    const backup = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      tree: JSON.parse(JSON.stringify(tree)),
      versions: JSON.parse(JSON.stringify(versions)),
      moments, activities, memorials, honors,
      chatMessages: Object.fromEntries(
        Object.entries(messages).filter(([k]) => k.includes(treeId))
      )
    };

    this._download(JSON.stringify(backup, null, 2), `${tree.name || '族谱'}_备份_${this._dateStr()}.json`, 'application/json');
    UI.toast('JSON备份已下载', 'success');
  },

  // 导入JSON备份
  importJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
        try {
          const backup = JSON.parse(e.target.result);
          if (!backup.tree) throw new Error('无效的备份文件');

          Store.update('ft_trees', trees => {
            const idx = trees.findIndex(t => t.id === backup.tree.id);
            if (idx >= 0) trees[idx] = backup.tree;
            else trees.push(backup.tree);
          });

          if (backup.versions) {
            Store.update('ft_versions', versions => {
              versions[backup.tree.id] = backup.versions;
            });
          }

          UI.toast('导入成功', 'success');
          resolve(backup);
        } catch (err) {
          UI.toast('导入失败：' + err.message, 'error');
          reject(err);
        }
      };
      reader.readAsText(file);
    });
  },

  // 导出Excel
  exportExcel(treeId) {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree?.members?.length) { UI.toast('无数据可导出', 'warning'); return; }

    const headers = ['姓名', '性别', '辈分', '出生日期', '去世日期', '籍贯', '现居地', '简介'];
    const rows = tree.members.map(m => [
      m.name, m.gender === 'male' ? '男' : '女', m.generation || '',
      m.birthDate || '', m.deathDate || '', m.birthPlace || '',
      m.currentCity || '', m.bio || ''
    ]);

    const csvContent = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    this._download('\uFEFF' + csvContent, `${tree.name || '族谱'}_人员表_${this._dateStr()}.csv`, 'text/csv;charset=utf-8');
    UI.toast('Excel已下载', 'success');
  },

  // 导出文字版族谱
  exportText(treeId) {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree?.members?.length) return;

    const members = tree.members;
    const roots = members.filter(m => !m.parentId);
    let text = `${tree.name || '族谱'}\n${'='.repeat(40)}\n\n`;
    text += `姓氏：${tree.surname || '未设置'}\n`;
    text += `堂号：${tree.hallName || '未设置'}\n`;
    text += `始祖：${tree.ancestor || '未设置'}\n`;
    text += `族人总数：${members.length}\n\n`;

    const printMember = (m, indent = 0) => {
      const prefix = '  '.repeat(indent);
      const gender = m.gender === 'male' ? '♂' : '♀';
      const years = m.birthDate ? `(${m.birthDate}${m.deathDate ? ' - ' + m.deathDate : ''})` : '';
      text += `${prefix}${gender} ${m.name} ${years}${m.bio ? ' — ' + m.bio : ''}\n`;

      // 配偶
      const spouses = members.filter(s => s.spouseId === m.id);
      spouses.forEach(s => {
        text += `${prefix}  ♀ ${s.name}（配偶）\n`;
      });

      // 子女
      const children = members.filter(c => c.parentId === m.id);
      children.forEach(c => printMember(c, indent + 1));
    };

    roots.forEach(r => printMember(r));
    this._download(text, `${tree.name || '族谱'}_文字版_${this._dateStr()}.txt`, 'text/plain');
    UI.toast('文字版已下载', 'success');
  },

  // 导出版本日志
  exportVersionLog(treeId) {
    const versions = VersionManager.getVersions(treeId);
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);

    let text = `${tree?.name || '族谱'} — 版本记录\n${'='.repeat(40)}\n\n`;
    versions.forEach((v, i) => {
      text += `版本 ${versions.length - i}\n`;
      text += `  时间：${new Date(v.timestamp).toLocaleString('zh-CN')}\n`;
      text += `  说明：${v.description}\n`;
      text += `  族人数：${v.memberCount}\n\n`;
    });

    this._download(text, `${tree?.name || '族谱'}_版本日志_${this._dateStr()}.txt`, 'text/plain');
    UI.toast('版本日志已下载', 'success');
  },

  // 导出PNG（使用Canvas渲染）
  exportPNG(treeId) {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree?.members?.length) { UI.toast('无数据可导出', 'warning'); return; }

    // 创建Canvas
    const canvas = document.createElement('canvas');
    const members = tree.members;
    const nodeW = 160, nodeH = 70, gapX = 40, gapY = 80;
    const cols = Math.ceil(Math.sqrt(members.length));
    const rows = Math.ceil(members.length / cols);
    const w = cols * (nodeW + gapX) + 100;
    const h = rows * (nodeH + gapY) + 100;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // 背景
    ctx.fillStyle = '#FAF8F5';
    ctx.fillRect(0, 0, w, h);

    // 标题
    ctx.fillStyle = '#8B1A1A';
    ctx.font = 'bold 24px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tree.name || '族谱', w / 2, 40);

    // 渲染节点
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    members.forEach((m, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 50 + col * (nodeW + gapX);
      const y = 60 + row * (nodeH + gapY);

      // 节点框
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E0DCD6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, nodeW, nodeH, 8);
      ctx.fill();
      ctx.stroke();

      // 性别颜色
      ctx.fillStyle = m.gender === 'female' ? '#E91E63' : '#1565C0';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.gender === 'female' ? '♀' : '♂', x + 20, y + 30);

      // 姓名
      ctx.fillStyle = '#2C2C2C';
      ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(m.name, x + nodeW / 2, y + 30);

      // 年份
      if (m.birthDate) {
        ctx.fillStyle = '#6B6B6B';
        ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.fillText(`${m.birthDate}${m.deathDate ? ' - ' + m.deathDate : ''}`, x + nodeW / 2, y + 50);
      }
    });

    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${tree.name || '族谱'}_世系图_${this._dateStr()}.png`;
      a.click();
      URL.revokeObjectURL(url);
      UI.toast('PNG图片已下载', 'success');
    });
  },

  _download(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  _dateStr() {
    return new Date().toISOString().slice(0, 10).replace(/-/g, '');
  }
};
