const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const DATA_DIR = path.join(__dirname, '..', 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class LocalDBService {
  constructor(tableName = 'default', keySchema = null) {
    this.tableName = tableName;
    this.keySchema = keySchema;
    this.filePath = path.join(DATA_DIR, `${tableName}.json`);
    this._cache = null;
  }

  _load() {
    if (this._cache !== null) return this._cache;
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        this._cache = JSON.parse(raw);
      } else {
        this._cache = [];
      }
    } catch {
      this._cache = [];
    }
    return this._cache;
  }

  _save() {
    fs.writeFileSync(this.filePath, JSON.stringify(this._cache, null, 2), 'utf-8');
  }

  async createItem(item) {
    try {
      const data = this._load();
      data.push(item);
      this._save();
      logger.info(`[LocalDB] Created item in ${this.tableName}`);
      return { success: true, data: item };
    } catch (error) {
      logger.error(`[LocalDB] Error creating item: ${error.message}`);
      throw new Error(`Failed to create item: ${error.message}`);
    }
  }

  async getItem(id, keyName = 'id') {
    try {
      const data = this._load();
      const item = data.find((row) => row[keyName] === id);
      if (!item) {
        return { success: false, data: null };
      }
      return { success: true, data: { ...item } };
    } catch (error) {
      logger.error(`[LocalDB] Error fetching item: ${error.message}`);
      throw new Error(`Failed to fetch item: ${error.message}`);
    }
  }

  async updateItem(id, updates, keyName = 'id') {
    try {
      const data = this._load();
      const idx = data.findIndex((row) => row[keyName] === id);
      if (idx === -1) {
        throw new Error(`Item with ${keyName}=${id} not found`);
      }
      Object.assign(data[idx], updates);
      this._save();
      return { success: true, data: { ...data[idx] } };
    } catch (error) {
      logger.error(`[LocalDB] Error updating item: ${error.message}`);
      throw new Error(`Failed to update item: ${error.message}`);
    }
  }

  async deleteItem(id, keyName = 'id') {
    try {
      const data = this._load();
      const idx = data.findIndex((row) => row[keyName] === id);
      if (idx === -1) {
        return { success: true, data: null };
      }
      data.splice(idx, 1);
      this._save();
      return { success: true, data: null };
    } catch (error) {
      logger.error(`[LocalDB] Error deleting item: ${error.message}`);
      throw new Error(`Failed to delete item: ${error.message}`);
    }
  }

  async scan(scanParams = {}) {
    try {
      let data = [...this._load()];

      if (scanParams.FilterExpression && scanParams.ExpressionAttributeValues) {
        data = this._applyFilter(data, scanParams);
      }

      if (scanParams.Limit) {
        data = data.slice(0, scanParams.Limit);
      }

      return { success: true, data, count: data.length };
    } catch (error) {
      logger.error(`[LocalDB] Error scanning: ${error.message}`);
      throw new Error(`Failed to scan items: ${error.message}`);
    }
  }

  async query(queryParams) {
    return this.scan(queryParams);
  }

  async createTable() {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, '[]', 'utf-8');
    }
    this._cache = null;
    return { success: true, message: 'Table ready' };
  }

  _applyFilter(data, params) {
    const expr = params.FilterExpression || '';
    const vals = params.ExpressionAttributeValues || {};
    const names = params.ExpressionAttributeNames || {};

    const resolveField = (token) => {
      if (names[token]) return names[token];
      return token;
    };

    const simpleEq = expr.match(/(#?\w+)\s*=\s*(:[\w]+)/g);
    if (simpleEq) {
      for (const part of simpleEq) {
        const m = part.match(/(#?\w+)\s*=\s*(:[\w]+)/);
        if (m) {
          const field = resolveField(m[1]);
          const val = vals[m[2]];
          data = data.filter((row) => row[field] === val);
        }
      }
    }

    return data;
  }
}

module.exports = LocalDBService;
