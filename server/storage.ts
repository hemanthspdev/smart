import { db } from "./db";
import { users, tasks, notes, focusSessions, type User, type InsertUser, type Task, type InsertTask, type Note, type InsertNote, type FocusSession, type InsertFocusSession } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getTasks(userId: number): Promise<Task[]>;
  createTask(userId: number, task: InsertTask): Promise<Task>;
  updateTask(id: number, userId: number, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: number, userId: number): Promise<void>;

  getNotes(userId: number): Promise<Note[]>;
  createNote(userId: number, note: InsertNote): Promise<Note>;
  deleteNote(id: number, userId: number): Promise<void>;

  getFocusSessions(userId: number): Promise<FocusSession[]>;
  createFocusSession(userId: number, session: InsertFocusSession): Promise<FocusSession>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getTasks(userId: number): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.userId, userId));
  }

  async createTask(userId: number, insertTask: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values({ ...insertTask, userId }).returning();
    return task;
  }

  async updateTask(id: number, userId: number, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  async deleteTask(id: number, userId: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  async getNotes(userId: number): Promise<Note[]> {
    return await db.select().from(notes).where(eq(notes.userId, userId));
  }

  async createNote(userId: number, insertNote: InsertNote): Promise<Note> {
    const [note] = await db.insert(notes).values({ ...insertNote, userId }).returning();
    return note;
  }

  async deleteNote(id: number, userId: number): Promise<void> {
    await db.delete(notes).where(eq(notes.id, id));
  }

  async getFocusSessions(userId: number): Promise<FocusSession[]> {
    return await db.select().from(focusSessions).where(eq(focusSessions.userId, userId));
  }

  async createFocusSession(userId: number, insertSession: InsertFocusSession): Promise<FocusSession> {
    const [session] = await db.insert(focusSessions).values({ ...insertSession, userId }).returning();
    return session;
  }
}

export const storage = new DatabaseStorage();
