/* ==================== 族谱树引擎 ==================== */
const GenealogyTree = {
  svg: null,
  container: null,
  transform: { x: 0, y: 0, scale: 1 },
  selectedNode: null,
  treeData: null,
  treeId: null,
  NODE_W: 160,
  NODE_H: 70,
  GAP_X: 40,
  GAP_Y: 80,
  isDragging: false,
  dragStart: { x: 0, y: 0 },

  init(containerEl, treeId) {
    this.container = containerEl;
    this.treeId = treeId;
    this.loadTree();
    this.render();
    this.bindEvents();
  },

  loadTree() {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === this.treeId);
    if (!tree) return;
    this.treeData = tree;
  },

  // 计算树布局
  layoutTree() {
    if (!this.treeData?.members?.length) return { nodes: [], links: [] };
    const members = this.treeData.members;
    const nodes = [];
    const links = [];
    const visited = new Set();

    // 找到始祖（没有parentId的成员）
    const roots = members.filter(m => !m.parentId);
    if (!roots.length && members.length) roots.push(members[0]);

    const layoutNode = (member, x, y, depth = 0) => {
      if (!member || visited.has(member.id)) return x;
      visited.add(member.id);

      const node = { ...member, x, y, depth };
      nodes.push(node);

      // 找配偶
      const spouses = members.filter(m => m.spouseId === member.id);
      // 找子女
      const children = members.filter(m => m.parentId === member.id);

      let childStartX = x;

      if (children.length) {
        const totalChildWidth = children.length * (this.NODE_W + this.GAP_X) - this.GAP_X;
        childStartX = x - totalChildWidth / 2 + this.NODE_W / 2;

        children.forEach((child, i) => {
          const childX = childStartX + i * (this.NODE_W + this.GAP_X);
          const childY = y + this.NODE_H + this.GAP_Y;
          links.push({ from: member.id, to: child.id, type: child.relationType || 'child' });
          layoutNode(child, childX, childY, depth + 1);
        });
      }

      // 配偶节点紧挨着
      spouses.forEach((spouse, i) => {
        const sx = x + this.NODE_W + 10 + i * (this.NODE_W + 10);
        const spouseNode = { ...spouse, x: sx, y, depth, isSpouse: true };
        nodes.push(spouseNode);
        links.push({ from: member.id, to: spouse.id, type: 'spouse' });
        visited.add(spouse.id);
      });

      return childStartX + children.length * (this.NODE_W + this.GAP_X);
    };

    let startX = 400;
    roots.forEach((root, i) => {
      layoutNode(root, startX + i * 400, 60);
    });

    // 处理未被访问的节点（断链）
    members.forEach(m => {
      if (!visited.has(m.id)) {
        nodes.push({ ...m, x: 200 + nodes.length * 50, y: 400, depth: 0, disconnected: true });
      }
    });

    return { nodes, links };
  },

  render() {
    if (!this.container) return;
    const { nodes, links } = this.layoutTree();

    if (!nodes.length) {
      this.container.innerHTML = `<div class="empty-state" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)">
        <div class="empty-state-icon">🌳</div>
        <div class="empty-state-text">暂无族人数据，点击左上角添加第一位族人</div>
      </div>`;
      return;
    }

    // 计算边界
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    nodes.forEach(n => {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + this.NODE_W);
      maxY = Math.max(maxY, n.y + this.NODE_H);
    });

    const padding = 60;
    const svgW = maxX - minX + padding * 2;
    const svgH = maxY - minY + padding * 2;
    const offsetX = -minX + padding;
    const offsetY = -minY + padding;

    const t = this.transform;
    const viewBox = `${-offsetX - t.x / t.scale} ${-offsetY - t.y / t.scale} ${svgW / t.scale} ${svgH / t.scale}`;

    // 渲染连线
    const linksSvg = links.map(link => {
      const from = nodes.find(n => n.id === link.from);
      const to = nodes.find(n => n.id === link.to);
      if (!from || !to) return '';
      const fx = from.x + offsetX + this.NODE_W / 2;
      const fy = from.y + offsetY + this.NODE_H;
      const tx = to.x + offsetX + this.NODE_W / 2;
      const ty = to.y + offsetY;
      const my = (fy + ty) / 2;
      if (link.type === 'spouse') {
        return `<line x1="${fx + this.NODE_W / 2}" y1="${fy - this.NODE_H / 2}" x2="${tx - this.NODE_W / 2}" y2="${ty + this.NODE_H / 2 - this.NODE_H / 2}" class="tree-link" stroke-dasharray="6,4"/>`;
      }
      return `<path d="M${fx},${fy} C${fx},${my} ${tx},${my} ${tx},${ty}" class="tree-link"/>`;
    }).join('');

    // 渲染节点
    const nodesSvg = nodes.map(n => {
      const nx = n.x + offsetX;
      const ny = n.y + offsetY;
      const isSelected = this.selectedNode === n.id;
      const genderClass = n.gender === 'female' ? 'tree-gender-f' : 'tree-gender-m';
      const genderIcon = n.gender === 'female' ? '♀' : '♂';
      const years = n.birthDate ? `${n.birthDate}${n.deathDate ? ' - ' + n.deathDate : ''}` : '';
      const selectedClass = isSelected ? ' selected' : '';
      const disconnected = n.disconnected ? ' stroke-dasharray="6,4"' : '';

      return `<g class="tree-node" data-id="${n.id}" transform="translate(${nx},${ny})">
        <rect class="tree-node-rect${selectedClass}" width="${this.NODE_W}" height="${this.NODE_H}"${disconnected}/>
        <text class="tree-node-name" x="${this.NODE_W / 2}" y="28" text-anchor="middle">
          <tspan class="${genderClass}">${genderIcon}</tspan> ${this._esc(n.name)}
        </text>
        <text class="tree-node-info" x="${this.NODE_W / 2}" y="48" text-anchor="middle">${years ? this._esc(years) : (n.generation ? '第' + n.generation + '世' : '')}</text>
      </g>`;
    }).join('');

    this.container.innerHTML = `
      <svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg">
        <g>${linksSvg}${nodesSvg}</g>
      </svg>
    `;

    this.svg = this.container.querySelector('svg');
  },

  bindEvents() {
    if (!this.container) return;

    // 点击节点
    this.container.addEventListener('click', e => {
      const node = e.target.closest('.tree-node');
      if (node) {
        e.stopPropagation();
        this.selectedNode = node.dataset.id;
        this.render();
        this.onNodeSelect?.(node.dataset.id);
        return;
      }
      // 点击空白取消选择
      if (e.target.closest('svg') && !e.target.closest('.tree-node')) {
        this.selectedNode = null;
        this.render();
        this.onNodeSelect?.(null);
      }
    });

    // 拖拽平移
    this.container.addEventListener('mousedown', e => {
      if (e.target.closest('.tree-node')) return;
      this.isDragging = true;
      this.dragStart = { x: e.clientX + this.transform.x, y: e.clientY + this.transform.y };
    });
    document.addEventListener('mousemove', e => {
      if (!this.isDragging) return;
      this.transform.x = this.dragStart.x - e.clientX;
      this.transform.y = this.dragStart.y - e.clientY;
      this.render();
    });
    document.addEventListener('mouseup', () => { this.isDragging = false; });

    // 缩放
    this.container.addEventListener('wheel', e => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      this.transform.scale = Math.max(0.2, Math.min(3, this.transform.scale * delta));
      this.render();
    }, { passive: false });

    // 触摸拖拽支持
    let touchStart = null;
    this.container.addEventListener('touchstart', e => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        if (e.target.closest('.tree-node')) return;
        this.isDragging = true;
        this.dragStart = { x: touch.clientX + this.transform.x, y: touch.clientY + this.transform.y };
      }
    }, { passive: true });
    this.container.addEventListener('touchmove', e => {
      if (!this.isDragging || e.touches.length !== 1) return;
      e.preventDefault();
      const touch = e.touches[0];
      this.transform.x = this.dragStart.x - touch.clientX;
      this.transform.y = this.dragStart.y - touch.clientY;
      this.render();
    }, { passive: false });
    this.container.addEventListener('touchend', () => { this.isDragging = false; });
  },

  zoomIn() { this.transform.scale = Math.min(3, this.transform.scale * 1.2); this.render(); },
  zoomOut() { this.transform.scale = Math.max(0.2, this.transform.scale * 0.8); this.render(); },
  fitView() { this.transform = { x: 0, y: 0, scale: 1 }; this.render(); },

  // CRUD
  addMember(member) {
    Store.update('ft_trees', trees => {
      const tree = trees.find(t => t.id === this.treeId);
      if (!tree) return;
      if (!tree.members) tree.members = [];
      member.id = Store.genId();
      member.createdAt = Date.now();
      tree.members.push(member);
      // 记录版本
      VersionManager.addVersion(this.treeId, `添加族人：${member.name}`, Auth.getUser()?.id);
    });
    this.loadTree();
    this.render();
    UI.toast('添加成功', 'success');
  },

  updateMember(memberId, data) {
    Store.update('ft_trees', trees => {
      const tree = trees.find(t => t.id === this.treeId);
      if (!tree) return;
      const idx = tree.members.findIndex(m => m.id === memberId);
      if (idx < 0) return;
      const oldName = tree.members[idx].name;
      tree.members[idx] = { ...tree.members[idx], ...data, updatedAt: Date.now() };
      VersionManager.addVersion(this.treeId, `修改族人：${oldName}${data.name && data.name !== oldName ? ' → ' + data.name : ''}`, Auth.getUser()?.id);
    });
    this.loadTree();
    this.render();
    UI.toast('保存成功', 'success');
  },

  deleteMember(memberId) {
    const member = this.treeData?.members?.find(m => m.id === memberId);
    Store.update('ft_trees', trees => {
      const tree = trees.find(t => t.id === this.treeId);
      if (!tree) return;
      // 将子女挂到被删节点的父节点
      tree.members.forEach(m => {
        if (m.parentId === memberId) m.parentId = member?.parentId || null;
        if (m.spouseId === memberId) m.spouseId = null;
      });
      tree.members = tree.members.filter(m => m.id !== memberId);
      VersionManager.addVersion(this.treeId, `删除族人：${member?.name || '未知'}`, Auth.getUser()?.id);
    });
    this.selectedNode = null;
    this.loadTree();
    this.render();
    UI.toast('已删除', 'success');
  },

  getMember(id) {
    return this.treeData?.members?.find(m => m.id === id);
  },

  getMembers() {
    return this.treeData?.members || [];
  },

  // 获取支系（同父系祖先的成员）
  getBranches() {
    const members = this.getMembers();
    const roots = members.filter(m => !m.parentId);
    return roots.map(r => ({
      id: r.id,
      name: r.name,
      members: this._getDescendants(r.id, members)
    }));
  },

  _getDescendants(parentId, members) {
    const result = [];
    const children = members.filter(m => m.parentId === parentId);
    children.forEach(c => {
      result.push(c);
      result.push(...this._getDescendants(c.id, members));
    });
    return result;
  },

  _esc(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  onNodeSelect: null
};
