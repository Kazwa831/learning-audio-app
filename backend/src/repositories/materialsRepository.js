import { db } from "../db/index.js";

// user_id は未認証の現段階では常にnull。JWT認証導入後、各関数にuserIdを渡してWHERE user_id = ?を足す想定。

const insertStmt = db.prepare(`
  INSERT INTO materials (title, content_text, source_type)
  VALUES (@title, @contentText, @sourceType)
`);

const listStmt = db.prepare(`
  SELECT id, user_id, title, content_text, source_type, created_at
  FROM materials
  ORDER BY created_at DESC
`);

const getByIdStmt = db.prepare(`
  SELECT id, user_id, title, content_text, source_type, created_at
  FROM materials
  WHERE id = ?
`);

const deleteStmt = db.prepare(`
  DELETE FROM materials WHERE id = ?
`);

export function createMaterial({ title, contentText, sourceType = "text" }) {
  const result = insertStmt.run({ title, contentText, sourceType });
  return getByIdStmt.get(result.lastInsertRowid);
}

export function listMaterials() {
  return listStmt.all();
}

export function getMaterialById(id) {
  return getByIdStmt.get(id);
}

export function deleteMaterial(id) {
  const result = deleteStmt.run(id);
  return result.changes > 0;
}
