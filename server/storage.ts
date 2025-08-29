import { type User, type InsertUser, type CV, type InsertCV } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // CV operations
  getCV(id: string): Promise<CV | undefined>;
  getAllCVs(): Promise<CV[]>;
  searchCVs(query: string): Promise<CV[]>;
  createCV(cv: InsertCV): Promise<CV>;
  updateCV(id: string, cv: Partial<InsertCV>): Promise<CV | undefined>;
  deleteCV(id: string): Promise<boolean>;
  getCVStats(): Promise<{
    total: number;
    processedToday: number;
    successRate: number;
    topSkills: Array<{ skill: string; count: number }>;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cvs: Map<string, CV>;

  constructor() {
    this.users = new Map();
    this.cvs = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getCV(id: string): Promise<CV | undefined> {
    return this.cvs.get(id);
  }

  async getAllCVs(): Promise<CV[]> {
    return Array.from(this.cvs.values()).sort((a, b) => 
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  async searchCVs(query: string): Promise<CV[]> {
    const queryLower = query.toLowerCase();
    return Array.from(this.cvs.values()).filter(cv => {
      const fullName = `${cv.firstName} ${cv.lastName}`.toLowerCase();
      const skills = cv.skills?.join(' ').toLowerCase() || '';
      const title = cv.professionalTitle?.toLowerCase() || '';
      
      return fullName.includes(queryLower) || 
             skills.includes(queryLower) || 
             title.includes(queryLower);
    });
  }

  async createCV(insertCV: InsertCV): Promise<CV> {
    const id = randomUUID();
    const cv: CV = {
      ...insertCV,
      id,
      uploadedAt: new Date().toISOString(),
      skills: insertCV.skills || [],
      workExperience: insertCV.workExperience || [],
      education: insertCV.education || [],
      phone: insertCV.phone || null,
      professionalTitle: insertCV.professionalTitle || null,
      address: insertCV.address || null,
      summary: insertCV.summary || null,
      fileName: insertCV.fileName || null,
      fileType: insertCV.fileType || null,
      processingStatus: insertCV.processingStatus || 'processed',
    };
    this.cvs.set(id, cv);
    return cv;
  }

  async updateCV(id: string, updateData: Partial<InsertCV>): Promise<CV | undefined> {
    const cv = this.cvs.get(id);
    if (!cv) return undefined;

    const updatedCV = { ...cv, ...updateData };
    this.cvs.set(id, updatedCV);
    return updatedCV;
  }

  async deleteCV(id: string): Promise<boolean> {
    return this.cvs.delete(id);
  }

  async getCVStats(): Promise<{
    total: number;
    processedToday: number;
    successRate: number;
    topSkills: Array<{ skill: string; count: number }>;
  }> {
    const allCvs = Array.from(this.cvs.values());
    const today = new Date().toDateString();
    
    const processedToday = allCvs.filter(cv => 
      new Date(cv.uploadedAt).toDateString() === today
    ).length;

    const processed = allCvs.filter(cv => cv.processingStatus === 'processed').length;
    const successRate = allCvs.length > 0 ? (processed / allCvs.length) * 100 : 0;

    // Count skills
    const skillCounts: Record<string, number> = {};
    allCvs.forEach(cv => {
      cv.skills?.forEach(skill => {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      });
    });

    const topSkills = Object.entries(skillCounts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      total: allCvs.length,
      processedToday,
      successRate: Math.round(successRate * 10) / 10,
      topSkills,
    };
  }
}

export const storage = new MemStorage();
