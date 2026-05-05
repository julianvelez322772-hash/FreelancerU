const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");
let instance = null;
const DB_PATH = path.join(__dirname, "../../freelanceu.db");

class DatabaseConnection {
  constructor() { if (instance) return instance; instance = this; }
  static getInstance() { if (!instance) new DatabaseConnection(); return instance; }
  async init() {
    const SQL = await initSqlJs();
    this.db = fs.existsSync(DB_PATH) ? new SQL.Database(fs.readFileSync(DB_PATH)) : new SQL.Database();
    this.db.run("PRAGMA foreign_keys = ON");
    this._initTables(); this._save();
  }
  getDb() { return this; }
  prepare(sql) {
    const self = this;
    return {
      run(...p) { self.db.run(sql, p); self._save(); },
      get(...p) {
        const s = self.db.prepare(sql); s.bind(p);
        let row = null;
        if (s.step()) { const c=s.getColumnNames(),v=s.get(); row={}; c.forEach((k,i)=>row[k]=v[i]); }
        s.free(); return row;
      },
      all(...p) {
        const rows=[], s=self.db.prepare(sql); s.bind(p);
        while(s.step()) { const c=s.getColumnNames(),v=s.get(),r={}; c.forEach((k,i)=>r[k]=v[i]); rows.push(r); }
        s.free(); return rows;
      }
    };
  }
  _save() { fs.writeFileSync(DB_PATH, Buffer.from(this.db.export())); }
  _initTables() {
    this.db.run(`CREATE TABLE IF NOT EXISTS usuarios (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, correo TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, rol TEXT NOT NULL, universidad TEXT NOT NULL, carrera TEXT NOT NULL, habilidades TEXT DEFAULT '[]', descripcion TEXT DEFAULT '', calificacion_promedio REAL DEFAULT 0, saldo REAL DEFAULT 0, estado TEXT DEFAULT 'pendiente', codigo_verificacion TEXT, fecha_registro TEXT DEFAULT (datetime('now')))`);
    this.db.run(`CREATE TABLE IF NOT EXISTS gigs (id TEXT PRIMARY KEY, freelancer_id TEXT NOT NULL, titulo TEXT NOT NULL, descripcion TEXT NOT NULL, precio REAL NOT NULL, categoria TEXT NOT NULL, tiempo_entrega INTEGER NOT NULL, imagenes TEXT DEFAULT '[]', estado INTEGER DEFAULT 1, fecha_creacion TEXT DEFAULT (datetime('now')))`);
    this.db.run(`CREATE TABLE IF NOT EXISTS ordenes (id TEXT PRIMARY KEY, gig_id TEXT NOT NULL, cliente_id TEXT NOT NULL, freelancer_id TEXT NOT NULL, estado TEXT DEFAULT 'pendiente', monto REAL NOT NULL, comision REAL DEFAULT 0, fecha_inicio TEXT DEFAULT (datetime('now')), fecha_entrega TEXT)`);
    this.db.run(`CREATE TABLE IF NOT EXISTS pagos (id TEXT PRIMARY KEY, orden_id TEXT NOT NULL, monto REAL NOT NULL, comision REAL NOT NULL, estado TEXT DEFAULT 'retenido', metodo TEXT DEFAULT 'stripe', fecha_liberacion TEXT)`);
    this.db.run(`CREATE TABLE IF NOT EXISTS notificaciones (id TEXT PRIMARY KEY, usuario_id TEXT NOT NULL, tipo TEXT NOT NULL, mensaje TEXT NOT NULL, leida INTEGER DEFAULT 0, fecha TEXT DEFAULT (datetime('now')))`);
  }
}
module.exports = DatabaseConnection;
