/* ==================== AI智能模块 ==================== */
const AI = {
  // OCR模拟识别（实际项目中接入真实OCR API）
  async ocrRecognize(imageData) {
    await this._delay(2000);
    // 模拟返回识别结果
    return {
      success: true,
      results: [
        { name: '张三', generation: '第十二世', birthDate: '1850', deathDate: '1920', confidence: 0.92 },
        { name: '张四', generation: '第十三世', birthDate: '1875', deathDate: '1940', confidence: 0.88 },
        { name: '张五', generation: '第十四世', birthDate: '1900', deathDate: '1970', confidence: 0.85 }
      ],
      note: '此为AI识别结果，请人工核对后确认导入'
    };
  },

  // 批量导入OCR结果到族谱
  importOCRResults(treeId, results, parentId = null) {
    Store.update('ft_trees', trees => {
      const tree = trees.find(t => t.id === treeId);
      if (!tree) return;
      if (!tree.members) tree.members = [];
      results.forEach(r => {
        tree.members.push({
          id: Store.genId(),
          name: r.name,
          generation: r.generation,
          birthDate: r.birthDate || '',
          deathDate: r.deathDate || '',
          parentId: parentId,
          gender: 'male',
          bio: 'OCR识别导入',
          createdAt: Date.now()
        });
      });
      VersionManager.addVersion(treeId, `OCR批量导入 ${results.length} 位族人`, Auth.getUser()?.id);
    });
    return results.length;
  },

  // 世系逻辑校验
  checkLogic(treeId) {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree?.members) return { issues: [] };

    const issues = [];
    const members = tree.members;

    members.forEach(m => {
      // 检查辈分一致性
      if (m.parentId) {
        const parent = members.find(p => p.id === m.parentId);
        if (parent && m.generation && parent.generation) {
          const childGen = parseInt(m.generation);
          const parentGen = parseInt(parent.generation);
          if (!isNaN(childGen) && !isNaN(parentGen) && childGen <= parentGen) {
            issues.push({ type: 'generation', severity: 'error', message: `${m.name}的辈分(${m.generation})不应高于或等于父辈${parent.name}(${parent.generation})`, memberId: m.id });
          }
        }
      }

      // 检查时间逻辑
      if (m.birthDate && m.deathDate) {
        const birth = parseInt(m.birthDate);
        const death = parseInt(m.deathDate);
        if (!isNaN(birth) && !isNaN(death) && death <= birth) {
          issues.push({ type: 'date', severity: 'error', message: `${m.name}的去世年份(${m.deathDate})不应早于出生年份(${m.birthDate})`, memberId: m.id });
        }
      }

      // 检查是否有配偶关系但无配偶记录
      if (m.spouseId) {
        const spouse = members.find(s => s.id === m.spouseId);
        if (!spouse) {
          issues.push({ type: 'relation', severity: 'warning', message: `${m.name}的配偶记录不存在`, memberId: m.id });
        }
      }
    });

    return { issues, checkedAt: Date.now() };
  },

  // 字辈续写
  async generateGenerationNames(existingNames, count = 10) {
    await this._delay(1500);
    const schemes = [];

    // 方案一：按偏旁部首延续
    const scheme1 = [];
    const radicals = ['木', '水', '火', '土', '金', '玉', '石', '山', '田', '禾'];
    for (let i = 0; i < count; i++) {
      scheme1.push(this._genChar(radicals[i % radicals.length]));
    }
    schemes.push({ name: '偏旁延续', names: scheme1, meaning: '以五行偏旁为序，寓意家族生生不息' });

    // 方案二：寓意吉祥
    const auspicious = ['德', '仁', '义', '礼', '智', '信', '忠', '孝', '廉', '恥'];
    schemes.push({ name: '德行传承', names: auspicious.slice(0, count), meaning: '以传统美德为字辈，望后人修身齐家' });

    // 方案三：自然意象
    const nature = ['松', '竹', '梅', '兰', '菊', '莲', '桂', '柏', '榕', '樟'];
    schemes.push({ name: '自然意象', names: nature.slice(0, count), meaning: '以自然之物为名，寓意品格高洁' });

    return schemes;
  },

  // 族谱序言生成
  async generatePreface(treeInfo) {
    await this._delay(2000);
    const surname = treeInfo.surname || '某';
    const hallName = treeInfo.hallName || '';
    const ancestor = treeInfo.ancestor || '始祖';
    const year = new Date().getFullYear();

    return `《${surname}氏族谱》序言

盖闻木有本而枝茂，水有源而流长。${surname}氏一族，源远流长，上溯${ancestor}，世代繁衍，耕读传家，忠厚继世。

${hallName ? `堂号"${hallName}"，承先人之遗风，启后世之典范。` : ''}吾族自开基以来，历数百年风雨，族人散布四方，然血脉相连，宗亲之情不减。

今逢盛世，国泰民安，族中贤达倡议重修族谱，以继往开来，使后世子孙知其所出，明其所承。此次修谱，广搜博采，详加考证，力求准确完整。

愿吾族后人，承先祖之德行，继家族之传统，团结互助，共创辉煌。是为序。

${year}年 重修`;
  },

  // 家族简介生成
  async generateFamilyIntro(treeInfo) {
    await this._delay(1500);
    const surname = treeInfo.surname || '某';
    return `${surname}氏家族简介

${surname}氏家族，历史悠久，传承有序。始祖${treeInfo.ancestor || '开基以来'}，历经数代繁衍，族人遍布各地。

家族秉承"耕读传家、忠厚继世"之家训，历代族人勤奋好学，忠孝节义，人才辈出。族中先贤或为官清廉，或经商有道，或治学严谨，皆为后世楷模。

本族谱记录了自始祖以下各代族人的生平事迹、世系传承，旨在"敬宗收族、明辨昭穆"，使后世子孙知根溯源，不忘根本。`;
  },

  // 亲属关系计算
  calculateRelation(person1Id, person2Id, treeId) {
    const trees = Store.get('ft_trees') || [];
    const tree = trees.find(t => t.id === treeId);
    if (!tree?.members) return null;

    const members = tree.members;
    const p1 = members.find(m => m.id === person1Id);
    const p2 = members.find(m => m.id === person2Id);
    if (!p1 || !p2) return null;

    // 向上找共同祖先
    const ancestors1 = this._getAncestors(person1Id, members);
    const ancestors2 = this._getAncestors(person2Id, members);

    // 配偶关系
    if (p1.spouseId === p2.id) return { relation: '配偶', formal: p1.gender === 'male' ? '妻' : '夫' };

    // 父子关系
    if (p1.parentId === p2.id) return { relation: p2.gender === 'male' ? '父子' : '母子', formal: p2.gender === 'male' ? '父' : '母' };
    if (p2.parentId === p1.id) return { relation: p1.gender === 'male' ? '父子' : '母子', formal: p1.gender === 'male' ? '子' : '女' };

    // 兄弟姐妹
    if (p1.parentId && p1.parentId === p2.parentId) {
      return { relation: '兄弟姐妹', formal: p1.gender === 'male' ? '兄弟' : '姐妹' };
    }

    // 祖孙
    if (ancestors2.includes(person1Id)) {
      const genDiff = ancestors2.indexOf(person1Id);
      if (genDiff === 1) return { relation: '祖孙', formal: p1.gender === 'male' ? '孙' : '孙女' };
      if (genDiff === 2) return { relation: '曾祖孙', formal: '曾孙' };
    }
    if (ancestors1.includes(person2Id)) {
      const genDiff = ancestors1.indexOf(person2Id);
      if (genDiff === 1) return { relation: '祖孙', formal: p2.gender === 'male' ? '祖父' : '祖母' };
    }

    // 叔伯/姑/姨/舅
    const parent1 = members.find(m => m.id === p1.parentId);
    const parent2 = members.find(m => m.id === p2.parentId);
    if (parent1 && parent2 && parent1.parentId === parent2.parentId) {
      return { relation: '堂/表亲', formal: '堂/表兄弟姐妹' };
    }

    return { relation: '宗亲', formal: '宗亲' };
  },

  _getAncestors(personId, members) {
    const result = [];
    let current = members.find(m => m.id === personId);
    while (current?.parentId) {
      result.push(current.parentId);
      current = members.find(m => m.id === current.parentId);
    }
    return result;
  },

  // 全网寻根匹配
  async searchRoots(treeId, searchData) {
    await this._delay(2000);
    // 模拟寻根匹配结果
    return {
      matches: [
        {
          source: '全国族谱数据库',
          surname: searchData.surname,
          matchScore: 0.85,
          hallName: '清河堂',
          location: '河北省清河县',
          ancestor: '张挥',
          generationOverlap: ['德', '仁', '义'],
          description: '字辈中"德、仁、义"与您的族谱高度匹配，可能为同源分支'
        },
        {
          source: '南方宗亲数据库',
          surname: searchData.surname,
          matchScore: 0.72,
          hallName: '百忍堂',
          location: '广东省梅州市',
          ancestor: '张化孙',
          generationOverlap: ['忠'],
          description: '始祖迁徙路线相似，字辈部分重合'
        }
      ],
      searchedAt: Date.now()
    };
  },

  // 多语言翻译（模拟）
  async translate(text, targetLang) {
    await this._delay(1000);
    // 简单模拟
    const map = {
      'en': { '张': 'Zhang', '王': 'Wang', '李': 'Li', '始祖': 'Ancestor', '族谱': 'Family Tree' },
      'zh-TW': {}
    };
    let result = text;
    if (map[targetLang]) {
      Object.entries(map[targetLang]).forEach(([k, v]) => {
        result = result.replace(new RegExp(k, 'g'), v);
      });
    }
    return { translated: result, lang: targetLang };
  },

  _genChar(radical) {
    const chars = { '木': '林', '水': '淼', '火': '焱', '土': '垚', '金': '鑫', '玉': '珏', '石': '磊', '山': '崇', '田': '畴', '禾': '秀' };
    return chars[radical] || '文';
  },

  _delay(ms) { return new Promise(r => setTimeout(r, ms)); }
};
