/* ==================== AI工具页 ==================== */
const AIToolsPage = {
  render() {
    const treeId = Store.get('ft_current_tree');
    if (!treeId) { Router.navigate('/dashboard'); return; }

    UI.setTitle(I18n.t('nav.ai_tools'));
    UI.render(`
      <div class="ai-tools-grid">
        <div class="ai-tool-card" onclick="AIToolsPage.ocrScan()">
          <div class="ai-tool-icon">📷</div>
          <div class="ai-tool-title">${I18n.t('ai.ocr_scan')}</div>
          <div class="ai-tool-desc">${I18n.t('ai.ocr_desc')}</div>
        </div>
        <div class="ai-tool-card" onclick="AIToolsPage.logicCheck()">
          <div class="ai-tool-icon">🔍</div>
          <div class="ai-tool-title">${I18n.t('ai.logic_check')}</div>
          <div class="ai-tool-desc">${I18n.t('ai.logic_check_desc')}</div>
        </div>
        <div class="ai-tool-card" onclick="AIToolsPage.genziWrite()">
          <div class="ai-tool-icon">✍️</div>
          <div class="ai-tool-title">${I18n.t('ai.genzi_write')}</div>
          <div class="ai-tool-desc">${I18n.t('ai.genzi_write_desc')}</div>
        </div>
        <div class="ai-tool-card" onclick="AIToolsPage.textGen()">
          <div class="ai-tool-icon">📝</div>
          <div class="ai-tool-title">${I18n.t('ai.text_gen')}</div>
          <div class="ai-tool-desc">${I18n.t('ai.text_gen_desc')}</div>
        </div>
        <div class="ai-tool-card" onclick="AIToolsPage.relationCalc()">
          <div class="ai-tool-icon">👨‍👩‍👧</div>
          <div class="ai-tool-title">${I18n.t('ai.relation_calc')}</div>
          <div class="ai-tool-desc">${I18n.t('ai.relation_calc_desc')}</div>
        </div>
        <div class="ai-tool-card" onclick="AIToolsPage.translate()">
          <div class="ai-tool-icon">🌐</div>
          <div class="ai-tool-title">${I18n.t('ai.translate')}</div>
          <div class="ai-tool-desc">${I18n.t('ai.translate_desc')}</div>
        </div>
        <div class="ai-tool-card" onclick="AIToolsPage.rootSearch()">
          <div class="ai-tool-icon">🔎</div>
          <div class="ai-tool-title">${I18n.t('ai.root_search')}</div>
          <div class="ai-tool-desc">${I18n.t('ai.root_search_desc')}</div>
        </div>
      </div>
    `);
  },

  ocrScan() {
    const treeId = Store.get('ft_current_tree');
    const body = `
      <p style="margin-bottom:var(--sp-md);color:var(--text-secondary)">上传老族谱照片，AI将自动识别繁体/手写文字并提取族人信息。</p>
      <div style="border:2px dashed var(--border);border-radius:var(--radius-lg);padding:var(--sp-2xl);text-align:center;cursor:pointer" onclick="document.getElementById('ocr-file').click()">
        <div style="font-size:2rem;margin-bottom:var(--sp-sm)">📷</div>
        <div>点击上传族谱照片</div>
        <input type="file" id="ocr-file" accept="image/*" style="display:none" onchange="AIToolsPage.processOCR(this)">
      </div>
      <div id="ocr-result" style="margin-top:var(--sp-lg)"></div>
    `;
    UI.modal({ title: '📷 OCR老族谱识别', body, size: 'lg' });
  },

  async processOCR(input) {
    if (!input.files?.length) return;
    const resultDiv = document.getElementById('ocr-result');
    resultDiv.innerHTML = `<div style="text-align:center"><div class="loading-spinner" style="margin:0 auto"></div><p style="margin-top:var(--sp-sm);color:var(--text-muted)">${I18n.t('ai.generating')}</p></div>`;

    const result = await AI.ocrRecognize();
    if (result.success) {
      resultDiv.innerHTML = `
        <h4>识别结果（${result.results.length}位族人）</h4>
        <p style="color:var(--warning);font-size:0.85rem;margin-bottom:var(--sp-md)">⚠️ ${result.note}</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>姓名</th><th>辈分</th><th>出生</th><th>去世</th><th>置信度</th></tr></thead>
            <tbody>${result.results.map(r => `
              <tr>
                <td>${r.name}</td><td>${r.generation || '-'}</td>
                <td>${r.birthDate || '-'}</td><td>${r.deathDate || '-'}</td>
                <td><span class="tag tag-success">${Math.round(r.confidence * 100)}%</span></td>
              </tr>
            `).join('')}</tbody>
          </table>
        </div>
        <button class="btn btn-primary" style="margin-top:var(--sp-md)" onclick="AIToolsPage.importOCR()">确认导入</button>
      `;
      this._ocrResults = result.results;
    }
  },

  importOCR() {
    if (!this._ocrResults) return;
    const treeId = Store.get('ft_current_tree');
    const count = AI.importOCRResults(treeId, this._ocrResults);
    UI.closeModal();
    UI.toast(`已导入 ${count} 位族人`, 'success');
    this._ocrResults = null;
  },

  logicCheck() {
    const treeId = Store.get('ft_current_tree');
    const result = AI.checkLogic(treeId);
    const body = result.issues.length === 0
      ? '<div style="text-align:center;padding:var(--sp-xl)"><div style="font-size:3rem">✅</div><h3>校验通过</h3><p style="color:var(--text-muted)">未发现逻辑错误</p></div>'
      : `
        <p style="margin-bottom:var(--sp-md)">发现 <strong>${result.issues.length}</strong> 个问题：</p>
        ${result.issues.map(i => `
          <div style="padding:var(--sp-sm);border-left:3px solid ${i.severity === 'error' ? 'var(--error)' : 'var(--warning)'};margin-bottom:var(--sp-sm);background:rgba(0,0,0,0.02);border-radius:0 var(--radius-sm) var(--radius-sm) 0">
            <span class="tag tag-${i.severity === 'error' ? 'error' : 'warning'}" style="margin-right:var(--sp-sm)">${i.type}</span>
            ${i.message}
          </div>
        `).join('')}
      `;
    UI.modal({ title: '🔍 世系逻辑校验', body, size: 'lg' });
  },

  async genziWrite() {
    const body = `
      <div class="form-group">
        <label class="form-label">现有字辈（可选，用于参考续写）</label>
        <input class="form-input" id="genzi-existing" placeholder="如：德仁义礼智信">
      </div>
      <div class="form-group">
        <label class="form-label">续写数量</label>
        <input class="form-input" id="genzi-count" type="number" value="10" min="1" max="20">
      </div>
      <button class="btn btn-primary" onclick="AIToolsPage.doGenzi()">AI生成方案</button>
      <div id="genzi-result" style="margin-top:var(--sp-lg)"></div>
    `;
    UI.modal({ title: '✍️ 字辈智能续写', body, size: 'lg' });
  },

  async doGenzi() {
    const existing = document.getElementById('genzi-existing')?.value || '';
    const count = parseInt(document.getElementById('genzi-count')?.value) || 10;
    const resultDiv = document.getElementById('genzi-result');
    resultDiv.innerHTML = `<div style="text-align:center"><div class="loading-spinner" style="margin:0 auto"></div><p style="margin-top:var(--sp-sm)">${I18n.t('ai.generating')}</p></div>`;

    const schemes = await AI.generateGenerationNames(existing.split(''), count);
    resultDiv.innerHTML = schemes.map(s => `
      <div class="card" style="margin-bottom:var(--sp-md)">
        <div class="card-header"><h4>${s.name}</h4></div>
        <div class="card-body">
          <div style="font-size:1.5rem;letter-spacing:0.3em;margin-bottom:var(--sp-sm);font-family:var(--font-serif)">${s.names.join(' ')}</div>
          <p style="color:var(--text-secondary);font-size:0.85rem">${s.meaning}</p>
        </div>
      </div>
    `).join('');
  },

  async textGen() {
    const treeId = Store.get('ft_current_tree');
    const tree = (Store.get('ft_trees') || []).find(t => t.id === treeId);
    const body = `
      <div class="tabs">
        <button class="tab-btn active" onclick="AIToolsPage.genText('preface',this)">族谱序言</button>
        <button class="tab-btn" onclick="AIToolsPage.genText('intro',this)">家族简介</button>
      </div>
      <div id="textgen-result">
        <button class="btn btn-primary" onclick="AIToolsPage.doTextGen()">AI自动生成</button>
      </div>
    `;
    UI.modal({ title: '📝 族谱文案生成', body, size: 'lg' });
    this._textGenType = 'preface';
    this._treeInfo = tree;
  },

  genText(type, btn) {
    this._textGenType = type;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  },

  async doTextGen() {
    const resultDiv = document.getElementById('textgen-result');
    resultDiv.innerHTML = `<div style="text-align:center"><div class="loading-spinner" style="margin:0 auto"></div><p style="margin-top:var(--sp-sm)">${I18n.t('ai.generating')}</p></div>`;

    const fn = this._textGenType === 'preface' ? AI.generatePreface : AI.generateFamilyIntro;
    const text = await fn(this._treeInfo || {});
    resultDiv.innerHTML = `
      <div style="background:var(--bg-input);padding:var(--sp-lg);border-radius:var(--radius-md);white-space:pre-wrap;font-family:var(--font-serif);line-height:2">${text}</div>
      <button class="btn btn-outline btn-sm" style="margin-top:var(--sp-md)" onclick="navigator.clipboard.writeText(document.querySelector('#textgen-result div').textContent);UI.toast('已复制','success')">📋 复制文本</button>
    `;
  },

  relationCalc() {
    const treeId = Store.get('ft_current_tree');
    const tree = (Store.get('ft_trees') || []).find(t => t.id === treeId);
    const members = tree?.members || [];
    const opts = members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');

    const body = `
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">第一个人</label>
          <select class="form-select" id="rel-p1">${opts}</select>
        </div>
        <div class="form-group">
          <label class="form-label">第二个人</label>
          <select class="form-select" id="rel-p2">${opts}</select>
        </div>
      </div>
      <button class="btn btn-primary" onclick="AIToolsPage.calcRelation()">计算关系</button>
      <div id="rel-result" style="margin-top:var(--sp-lg)"></div>
    `;
    UI.modal({ title: '👨‍👩‍👧 亲属关系计算', body });
  },

  calcRelation() {
    const treeId = Store.get('ft_current_tree');
    const p1 = document.getElementById('rel-p1')?.value;
    const p2 = document.getElementById('rel-p2')?.value;
    if (p1 === p2) { UI.toast('请选择两个不同的人', 'warning'); return; }
    const result = AI.calculateRelation(p1, p2, treeId);
    const resultDiv = document.getElementById('rel-result');
    if (result) {
      resultDiv.innerHTML = `<div class="card"><div class="card-body" style="text-align:center"><div style="font-size:2rem;margin-bottom:var(--sp-sm)">👨‍👩‍👧</div><h3>${result.relation}</h3><p style="color:var(--text-secondary)">标准称谓：${result.formal}</p></div></div>`;
    } else {
      resultDiv.innerHTML = '<p style="color:var(--text-muted)">无法确定关系</p>';
    }
  },

  translate() {
    const body = `
      <div class="form-group">
        <label class="form-label">要翻译的文本</label>
        <textarea class="form-textarea" id="trans-input" placeholder="输入要翻译的族谱内容..."></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">目标语言</label>
        <select class="form-select" id="trans-lang">
          <option value="zh-TW">繁體中文</option>
          <option value="en">English</option>
        </select>
      </div>
      <button class="btn btn-primary" onclick="AIToolsPage.doTranslate()">翻译</button>
      <div id="trans-result" style="margin-top:var(--sp-lg)"></div>
    `;
    UI.modal({ title: '🌐 多语言翻译', body });
  },

  async doTranslate() {
    const text = document.getElementById('trans-input')?.value;
    const lang = document.getElementById('trans-lang')?.value;
    if (!text) { UI.toast('请输入文本', 'warning'); return; }
    const resultDiv = document.getElementById('trans-result');
    resultDiv.innerHTML = `<div style="text-align:center"><div class="loading-spinner" style="margin:0 auto"></div></div>`;
    const result = await AI.translate(text, lang);
    resultDiv.innerHTML = `<div style="background:var(--bg-input);padding:var(--sp-lg);border-radius:var(--radius-md)">${result.translated}</div>`;
  },

  rootSearch() {
    const treeId = Store.get('ft_current_tree');
    const tree = (Store.get('ft_trees') || []).find(t => t.id === treeId);
    const body = `
      <p style="margin-bottom:var(--sp-md);color:var(--text-secondary)">根据字辈、始祖、堂号等信息，AI将全网匹配同源宗亲。</p>
      <div class="form-group">
        <label class="form-label">姓氏</label>
        <input class="form-input" id="root-surname" value="${tree?.surname || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">堂号</label>
        <input class="form-input" id="root-hall" value="${tree?.hallName || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">始祖</label>
        <input class="form-input" id="root-ancestor" value="${tree?.ancestor || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">字辈（部分即可）</label>
        <input class="form-input" id="root-genzi" placeholder="如：德仁义礼">
      </div>
      <button class="btn btn-primary" onclick="AIToolsPage.doRootSearch()">开始寻根</button>
      <div id="root-result" style="margin-top:var(--sp-lg)"></div>
    `;
    UI.modal({ title: '🔎 全网寻根', body, size: 'lg' });
  },

  async doRootSearch() {
    const resultDiv = document.getElementById('root-result');
    resultDiv.innerHTML = `<div style="text-align:center"><div class="loading-spinner" style="margin:0 auto"></div><p style="margin-top:var(--sp-sm)">正在全网搜索匹配...</p></div>`;

    const searchData = {
      surname: document.getElementById('root-surname')?.value,
      hallName: document.getElementById('root-hall')?.value,
      ancestor: document.getElementById('root-ancestor')?.value,
      generation: document.getElementById('root-genzi')?.value
    };

    const result = await AI.searchRoots(Store.get('ft_current_tree'), searchData);
    resultDiv.innerHTML = `
      <h4 style="margin-bottom:var(--sp-md)">匹配结果（${result.matches.length}条）</h4>
      ${result.matches.map(m => `
        <div class="card" style="margin-bottom:var(--sp-md)">
          <div class="card-body">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--sp-sm)">
              <h4>${m.hallName} · ${m.surname}氏</h4>
              <span class="tag tag-success">匹配度 ${Math.round(m.matchScore * 100)}%</span>
            </div>
            <div style="font-size:0.9rem;color:var(--text-secondary)">
              <div>📍 ${m.location}</div>
              <div>👤 始祖：${m.ancestor}</div>
              <div>📝 ${m.description}</div>
              ${m.generationOverlap.length ? `<div>🔗 重合字辈：${m.generationOverlap.join('、')}</div>` : ''}
            </div>
            <div style="font-size:0.75rem;color:var(--text-muted);margin-top:var(--sp-sm)">数据来源：${m.source}</div>
          </div>
        </div>
      `).join('')}
    `;
  }
};
