import type { Express } from "express";
import type { Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Protected middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Tasks Routes
  app.get(api.tasks.list.path, requireAuth, async (req, res) => {
    const tasks = await storage.getTasks(req.user!.id);
    res.json(tasks);
  });

  app.post(api.tasks.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.tasks.create.input.parse(req.body);
      const task = await storage.createTask(req.user!.id, input);
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  app.patch(api.tasks.update.path, requireAuth, async (req, res) => {
    const taskId = parseInt(req.params.id);
    const updates = api.tasks.update.input.parse(req.body);
    const task = await storage.updateTask(taskId, req.user!.id, updates);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  });

  app.delete(api.tasks.delete.path, requireAuth, async (req, res) => {
    const taskId = parseInt(req.params.id);
    await storage.deleteTask(taskId, req.user!.id);
    res.sendStatus(204);
  });

  // Notes Routes
  app.get(api.notes.list.path, requireAuth, async (req, res) => {
    const notes = await storage.getNotes(req.user!.id);
    res.json(notes);
  });

  app.post(api.notes.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.notes.create.input.parse(req.body);
      const note = await storage.createNote(req.user!.id, input);
      res.status(201).json(note);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  app.delete(api.notes.delete.path, requireAuth, async (req, res) => {
    const noteId = parseInt(req.params.id);
    await storage.deleteNote(noteId, req.user!.id);
    res.sendStatus(204);
  });

  // Focus Routes
  app.get(api.focus.list.path, requireAuth, async (req, res) => {
    const sessions = await storage.getFocusSessions(req.user!.id);
    res.json(sessions);
  });

  app.post(api.focus.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.focus.create.input.parse(req.body);
      const session = await storage.createFocusSession(req.user!.id, input);
      res.status(201).json(session);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  return httpServer;
}
