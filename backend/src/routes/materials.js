import { Router } from "express";
import {
  createMaterial,
  listMaterials,
  getMaterialById,
  deleteMaterial,
} from "../repositories/materialsRepository.js";

export const materialsRouter = Router();

materialsRouter.post("/materials", (req, res) => {
  const { title, contentText } = req.body;

  if (!title || !title.trim() || !contentText || !contentText.trim()) {
    return res.status(400).json({ error: "title and contentText are required" });
  }

  const material = createMaterial({ title, contentText, sourceType: "text" });
  res.status(201).json(material);
});

materialsRouter.get("/materials", (req, res) => {
  res.json(listMaterials());
});

materialsRouter.get("/materials/:id", (req, res) => {
  const material = getMaterialById(req.params.id);
  if (!material) {
    return res.status(404).json({ error: "material not found" });
  }
  res.json(material);
});

materialsRouter.delete("/materials/:id", (req, res) => {
  const deleted = deleteMaterial(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: "material not found" });
  }
  res.status(204).end();
});
