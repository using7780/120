import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCvSchema } from "@shared/schema";
import multer from "multer";
// import pdfParse from "pdf-parse"; // Dynamic import to avoid startup issues
import mammoth from "mammoth";

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and DOCX files are allowed.'));
    }
  }
});

function extractInfoFromText(text: string) {
  // Basic extraction logic - in production, this would use more sophisticated NLP
  const lines = text.split('\n').map(line => line.trim()).filter(line => line);
  
  // Extract email
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
  const emailMatch = text.match(emailRegex);
  const email = emailMatch ? emailMatch[0] : '';

  // Extract phone
  const phoneRegex = /(\+?1?[-.\s]?)?(\(?[0-9]{3}\)?[-.\s]?)?[0-9]{3}[-.\s]?[0-9]{4}/;
  const phoneMatch = text.match(phoneRegex);
  const phone = phoneMatch ? phoneMatch[0] : '';

  // Extract skills (look for common skill keywords)
  const skillKeywords = ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Java', 'C++', 'TypeScript', 'Angular', 'Vue.js', 'Docker', 'AWS', 'Git'];
  const skills = skillKeywords.filter(skill => 
    text.toLowerCase().includes(skill.toLowerCase())
  );

  // Try to extract name from first lines
  const potentialName = lines[0] || '';
  const nameParts = potentialName.split(' ').filter(part => part.length > 1);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  return {
    firstName,
    lastName,
    email,
    phone,
    skills,
    summary: lines.slice(1, 4).join(' '), // Use first few lines as summary
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all CVs
  app.get("/api/cvs", async (req, res) => {
    try {
      const { search } = req.query;
      let cvs;
      
      if (search && typeof search === 'string') {
        cvs = await storage.searchCVs(search);
      } else {
        cvs = await storage.getAllCVs();
      }
      
      res.json(cvs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch CVs" });
    }
  });

  // Get CV by ID
  app.get("/api/cvs/:id", async (req, res) => {
    try {
      const cv = await storage.getCV(req.params.id);
      if (!cv) {
        return res.status(404).json({ message: "CV not found" });
      }
      res.json(cv);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch CV" });
    }
  });

  // Create CV manually
  app.post("/api/cvs", async (req, res) => {
    try {
      const validatedData = insertCvSchema.parse(req.body);
      const cv = await storage.createCV(validatedData);
      res.status(201).json(cv);
    } catch (error) {
      res.status(400).json({ message: "Invalid CV data", error });
    }
  });

  // Upload CV file
  app.post("/api/cvs/upload", upload.single('file'), async (req: MulterRequest, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      let extractedText = '';
      
      // Parse based on file type
      if (req.file.mimetype === 'application/pdf') {
        try {
          const pdfParse = (await import('pdf-parse')).default;
          const pdfData = await pdfParse(req.file.buffer);
          extractedText = pdfData.text;
        } catch (error) {
          console.error('PDF parsing error:', error);
          extractedText = 'Failed to extract text from PDF';
        }
      } else if (req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const result = await mammoth.extractRawText({ buffer: req.file.buffer });
        extractedText = result.value;
      }

      // Extract information from text
      const extractedInfo = extractInfoFromText(extractedText);
      
      // Create CV with extracted info
      const cvData = {
        ...extractedInfo,
        fileName: req.file.originalname,
        fileType: req.file.mimetype,
        processingStatus: 'processed' as const,
      };

      const cv = await storage.createCV(cvData);
      res.status(201).json(cv);
    } catch (error) {
      console.error('File upload error:', error);
      res.status(500).json({ message: "Failed to process uploaded file" });
    }
  });

  // Update CV
  app.patch("/api/cvs/:id", async (req, res) => {
    try {
      const validatedData = insertCvSchema.partial().parse(req.body);
      const cv = await storage.updateCV(req.params.id, validatedData);
      if (!cv) {
        return res.status(404).json({ message: "CV not found" });
      }
      res.json(cv);
    } catch (error) {
      res.status(400).json({ message: "Invalid CV data", error });
    }
  });

  // Delete CV
  app.delete("/api/cvs/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCV(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "CV not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete CV" });
    }
  });

  // Get dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getCVStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
