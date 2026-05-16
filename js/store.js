/**
 * localStorage 数据存储层
 */
const STORAGE_KEY = 'datanotes_notes';
const CATEGORY_KEY = 'datanotes_categories';

const Store = {
  // ===== 分类管理 =====
  getCategories() {
    const raw = localStorage.getItem(CATEGORY_KEY);
    if (!raw) {
      this.saveCategories([...DEFAULT_CATEGORIES]);
      return [...DEFAULT_CATEGORIES];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [...DEFAULT_CATEGORIES];
    }
  },

  saveCategories(cats) {
    localStorage.setItem(CATEGORY_KEY, JSON.stringify(cats));
  },

  addCategory(name, icon) {
    var cats = this.getCategories();
    var id = 'cat_' + Date.now().toString(36);
    var colors = ['#58b8ff','#f7c948','#5ec269','#f78c48','#c084fc','#fb7185','#38bdf8','#a3e635','#fbbf24','#e879f9'];
    var color = colors[cats.length % colors.length];
    var newCat = { id: id, name: name, icon: icon || 'folder', color: color, isDefault: false };
    cats.push(newCat);
    this.saveCategories(cats);
    return newCat;
  },

  deleteCategory(catId, moveToId) {
    var cats = this.getCategories();
    var cat = cats.find(function(c) { return c.id === catId; });
    if (!cat || cat.isDefault) return false;
    var filtered = cats.filter(function(c) { return c.id !== catId; });
    this.saveCategories(filtered);
    // 将笔记迁移到目标分类
    var notes = this.getAll();
    var targetId = moveToId || (filtered.length > 0 ? filtered[0].id : 'python');
    var updated = false;
    notes.forEach(function(n) {
      if (n.category === catId) { n.category = targetId; updated = true; }
    });
    if (updated) this.saveAll(notes);
    return true;
  },

  // ===== 笔记管理 =====
  getAll() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      this.reset();
      return [...DEFAULT_NOTES];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [...DEFAULT_NOTES];
    }
  },

  saveAll(notes) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  },

  // 根据 ID 获取单条
  getById(id) {
    const notes = this.getAll();
    return notes.find(n => n.id === id) || null;
  },

  // 创建笔记
  create(note) {
    const notes = this.getAll();
    const newNote = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      category: note.category || 'python',
      title: note.title || '未命名笔记',
      content: note.content || '',
      tags: note.tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    notes.unshift(newNote);
    this.saveAll(notes);
    return newNote;
  },

  // 更新笔记
  update(id, data) {
    const notes = this.getAll();
    const idx = notes.findIndex(n => n.id === id);
    if (idx === -1) return null;
    notes[idx] = { ...notes[idx], ...data, updatedAt: new Date().toISOString() };
    this.saveAll(notes);
    return notes[idx];
  },

  // 删除笔记
  delete(id) {
    const notes = this.getAll();
    const filtered = notes.filter(n => n.id !== id);
    if (filtered.length === notes.length) return false;
    this.saveAll(filtered);
    return true;
  },

  // 按分类获取
  getByCategory(cat) {
    const notes = this.getAll();
    return cat === 'all' ? notes : notes.filter(n => n.category === cat);
  },

  // 搜索
  search(query) {
    const notes = this.getAll();
    if (!query.trim()) return notes;
    const q = query.toLowerCase();
    return notes.filter(n =>
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      (n.tags && n.tags.some(t => t.toLowerCase().includes(q)))
    );
  },

  // 导出为 JSON 文件
  export() {
    const notes = this.getAll();
    const blob = new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `datanotes_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // 从 JSON 导入（合并，以 ID 去重）
  import(jsonStr) {
    try {
      const incoming = JSON.parse(jsonStr);
      if (!Array.isArray(incoming)) throw new Error('格式错误：需要 JSON 数组');
      const existing = this.getAll();
      const existingIds = new Set(existing.map(n => n.id));
      const merged = [...existing];
      let added = 0;
      for (const note of incoming) {
        if (!existingIds.has(note.id)) {
          merged.unshift(note);
          added++;
        }
      }
      this.saveAll(merged);
      return { total: incoming.length, added };
    } catch (e) {
      throw new Error('导入失败：' + e.message);
    }
  },

  // 重置为默认数据
  reset() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...DEFAULT_NOTES]));
    localStorage.setItem(CATEGORY_KEY, JSON.stringify([...DEFAULT_CATEGORIES]));
  },

  // 统计各分类数量
  getCounts() {
    var notes = this.getAll();
    var cats = this.getCategories();
    var counts = { all: notes.length };
    cats.forEach(function(c) { counts[c.id] = notes.filter(function(n) { return n.category === c.id; }).length; });
    return counts;
  }
};
