

import express    from "express";
import cors       from "cors";
import mysql      from "mysql2/promise";
import dotenv     from "dotenv";

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:8080" })); // puerto de Vite
app.use(express.json({ limit: "10mb" }));           // limit para fotos base64

// ── Pool de conexiones MySQL ──────────────────────────────────
const pool = mysql.createPool({
  host:     process.env.DB_HOST     || "localhost",
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || "root",
  password: process.env.DB_PASS     || "",          // XAMPP por defecto no tiene contraseña
  database: process.env.DB_NAME     || "logicarga",
  waitForConnections: true,
  connectionLimit:    10,
});

// Test de conexión al arrancar
pool.getConnection()
  .then(conn => { console.log("✅ MySQL conectado"); conn.release(); })
  .catch(err  => { console.error("❌ Error MySQL:", err.message); process.exit(1); });


// ═══════════════════════════════════════════════════════════════
//  CHOFERES
// ═══════════════════════════════════════════════════════════════

// GET /api/choferes
app.get("/api/choferes", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM choferes ORDER BY id DESC");
  res.json(rows);
});

// GET /api/choferes/:id
app.get("/api/choferes/:id", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM choferes WHERE id = ?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: "Chofer no encontrado" });
  res.json(rows[0]);
});

// POST /api/choferes
app.post("/api/choferes", async (req, res) => {
  const { nombre, contacto, edad, antiguedad, camion, patente, itv, carnet, sicofisico } = req.body;
  const [result] = await pool.query(
    `INSERT INTO choferes (nombre, contacto, edad, antiguedad, camion, patente, itv, carnet, sicofisico)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [nombre, contacto, edad, antiguedad, camion, patente, itv, carnet, sicofisico]
  );
  const [rows] = await pool.query("SELECT * FROM choferes WHERE id = ?", [result.insertId]);
  res.status(201).json(rows[0]);
});

// PUT /api/choferes/:id
app.put("/api/choferes/:id", async (req, res) => {
  const { nombre, contacto, edad, antiguedad, camion, patente, itv, carnet, sicofisico } = req.body;
  await pool.query(
    `UPDATE choferes SET nombre=?, contacto=?, edad=?, antiguedad=?, camion=?, patente=?, itv=?, carnet=?, sicofisico=?
     WHERE id = ?`,
    [nombre, contacto, edad, antiguedad, camion, patente, itv, carnet, sicofisico, req.params.id]
  );
  const [rows] = await pool.query("SELECT * FROM choferes WHERE id = ?", [req.params.id]);
  res.json(rows[0]);
});

// DELETE /api/choferes/:id
app.delete("/api/choferes/:id", async (req, res) => {
  await pool.query("DELETE FROM choferes WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
});


// ═══════════════════════════════════════════════════════════════
//  REMITOS
// ═══════════════════════════════════════════════════════════════

// GET /api/remitos
app.get("/api/remitos", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT r.*, c.nombre AS chofer_nombre
    FROM remitos r
    JOIN choferes c ON c.id = r.chofer_id
    ORDER BY r.fecha DESC
  `);
  res.json(rows);
});

// POST /api/remitos
app.post("/api/remitos", async (req, res) => {
  const { chofer_id, origen, destino, fecha, facturado, mercaderia } = req.body;

  // Generar ID correlativo R-XXXXX
  const [[{ maxId }]] = await pool.query(
    "SELECT COALESCE(MAX(CAST(SUBSTRING(id, 3) AS UNSIGNED)), 0) AS maxId FROM remitos"
  );
  const newId = `R-${String(maxId + 1).padStart(5, "0")}`;

  await pool.query(
    `INSERT INTO remitos (id, chofer_id, origen, destino, fecha, estado, facturado, mercaderia)
     VALUES (?, ?, ?, ?, ?, 'Asignado', ?, ?)`,
    [newId, chofer_id, origen, destino, fecha, facturado, mercaderia]
  );
  const [[row]] = await pool.query(
    "SELECT r.*, c.nombre AS chofer_nombre FROM remitos r JOIN choferes c ON c.id=r.chofer_id WHERE r.id=?",
    [newId]
  );
  res.status(201).json(row);
});

// PUT /api/remitos/:id  (actualización parcial — estado, campos, etc.)
app.put("/api/remitos/:id", async (req, res) => {
  const fields = ["origen","destino","fecha","estado","facturado","mercaderia","chofer_id"];
  const updates = [];
  const values  = [];
  fields.forEach(f => {
    if (req.body[f] !== undefined) { updates.push(`${f}=?`); values.push(req.body[f]); }
  });
  if (!updates.length) return res.status(400).json({ error: "Nada para actualizar" });
  values.push(req.params.id);
  await pool.query(`UPDATE remitos SET ${updates.join(",")} WHERE id=?`, values);
  const [[row]] = await pool.query(
    "SELECT r.*, c.nombre AS chofer_nombre FROM remitos r JOIN choferes c ON c.id=r.chofer_id WHERE r.id=?",
    [req.params.id]
  );
  res.json(row);
});

// DELETE /api/remitos/:id
app.delete("/api/remitos/:id", async (req, res) => {
  await pool.query("DELETE FROM remitos WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
});


// ═══════════════════════════════════════════════════════════════
//  GASTOS
// ═══════════════════════════════════════════════════════════════

// GET /api/gastos
app.get("/api/gastos", async (req, res) => {
  const [gastos] = await pool.query(`
    SELECT g.*, c.nombre AS chofer_nombre
    FROM gastos g
    JOIN choferes c ON c.id = g.chofer_id
    ORDER BY g.fecha DESC
  `);
  // Adjuntar fotos a cada gasto
  const [fotos] = await pool.query("SELECT * FROM gasto_fotos");
  const fotoMap = {};
  fotos.forEach(f => {
    if (!fotoMap[f.gasto_id]) fotoMap[f.gasto_id] = [];
    fotoMap[f.gasto_id].push(f.url);
  });
  const result = gastos.map(g => ({ ...g, fotos: fotoMap[g.id] || [] }));
  res.json(result);
});

// POST /api/gastos
app.post("/api/gastos", async (req, res) => {
  const { remito_id, chofer_id, categoria, descripcion, monto, fecha, fotos = [] } = req.body;

  const [[{ maxId }]] = await pool.query(
    "SELECT COALESCE(MAX(CAST(SUBSTRING(id, 3) AS UNSIGNED)), 0) AS maxId FROM gastos"
  );
  const newId = `G-${String(maxId + 1).padStart(4, "0")}`;

  await pool.query(
    `INSERT INTO gastos (id, remito_id, chofer_id, categoria, descripcion, monto, fecha)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [newId, remito_id, chofer_id, categoria, descripcion, monto, fecha]
  );

  // Guardar fotos
  if (fotos.length) {
    const fotoValues = fotos.map(url => [newId, url]);
    await pool.query("INSERT INTO gasto_fotos (gasto_id, url) VALUES ?", [fotoValues]);
  }

  const [[row]] = await pool.query("SELECT * FROM gastos WHERE id=?", [newId]);
  res.status(201).json({ ...row, fotos });
});


// ═══════════════════════════════════════════════════════════════
//  PAGOS
// ═══════════════════════════════════════════════════════════════

// GET /api/pagos
app.get("/api/pagos", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.*, c.nombre AS chofer_nombre
    FROM pagos p
    JOIN choferes c ON c.id = p.chofer_id
    ORDER BY p.fecha_carga DESC
  `);
  res.json(rows);
});

// POST /api/pagos
app.post("/api/pagos", async (req, res) => {
  const { chofer_id, metodo, monto, concepto, fecha_carga, fecha_disponible, referencia } = req.body;

  const [[{ maxId }]] = await pool.query(
    "SELECT COALESCE(MAX(CAST(SUBSTRING(id, 3) AS UNSIGNED)), 0) AS maxId FROM pagos"
  );
  const newId = `P-${String(maxId + 1).padStart(4, "0")}`;

  await pool.query(
    `INSERT INTO pagos (id, chofer_id, metodo, monto, concepto, fecha_carga, fecha_disponible, referencia)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [newId, chofer_id, metodo, monto, concepto, fecha_carga, fecha_disponible, referencia || null]
  );
  const [[row]] = await pool.query(
    "SELECT p.*, c.nombre AS chofer_nombre FROM pagos p JOIN choferes c ON c.id=p.chofer_id WHERE p.id=?",
    [newId]
  );
  res.status(201).json(row);
});

// PUT /api/pagos/:id
app.put("/api/pagos/:id", async (req, res) => {
  const fields = ["chofer_id","metodo","monto","concepto","fecha_disponible","referencia"];
  const updates = [], values = [];
  fields.forEach(f => {
    if (req.body[f] !== undefined) { updates.push(`${f}=?`); values.push(req.body[f]); }
  });
  if (!updates.length) return res.status(400).json({ error: "Nada para actualizar" });
  values.push(req.params.id);
  await pool.query(`UPDATE pagos SET ${updates.join(",")} WHERE id=?`, values);
  const [[row]] = await pool.query(
    "SELECT p.*, c.nombre AS chofer_nombre FROM pagos p JOIN choferes c ON c.id=p.chofer_id WHERE p.id=?",
    [req.params.id]
  );
  res.json(row);
});

// DELETE /api/pagos/:id
app.delete("/api/pagos/:id", async (req, res) => {
  await pool.query("DELETE FROM pagos WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
});


// ── Iniciar servidor ──────────────────────────────────────────
app.listen(PORT, () => console.log(`🚀 API corriendo en http://localhost:${PORT}`));