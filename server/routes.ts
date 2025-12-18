import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { PDFParse } from "pdf-parse";
import { analyzeResume } from "./openai";
import { sendAnalysisEmail } from "./gmail";
import { analyzeResumeRequestSchema } from "@shared/schema";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/analyze", upload.single("resume"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No resume file uploaded" });
      }

      // Parse form data
      const email = req.body.email;
      const jobRole = req.body.jobRole;
      const customRole = req.body.customRole;

      // Validate email
      if (!email || !email.includes("@")) {
        return res.status(400).json({ error: "Valid email address is required" });
      }

      // Determine the role to use for analysis
      let targetRole = jobRole;
      if (jobRole === "Other" && customRole) {
        targetRole = customRole;
      }

      // Extract text from PDF using pdf-parse v2 API
      let resumeText: string;
      let parser: InstanceType<typeof PDFParse> | null = null;
      try {
        parser = new PDFParse({ data: req.file.buffer });
        const result = await parser.getText();
        resumeText = result.text;
        
        if (!resumeText || resumeText.trim().length < 50) {
          return res.status(400).json({ 
            error: "Could not extract enough text from the PDF. Please ensure your resume contains readable text." 
          });
        }
      } catch (pdfError) {
        console.error("PDF parsing error:", pdfError);
        return res.status(400).json({ 
          error: "Failed to read the PDF file. Please ensure it's a valid PDF document." 
        });
      } finally {
        if (parser) {
          await parser.destroy().catch(() => {});
        }
      }

      // Analyze resume with AI
      let analysis;
      try {
        analysis = await analyzeResume(resumeText, targetRole);
      } catch (aiError: any) {
        console.error("AI analysis error:", aiError);
        return res.status(500).json({ 
          error: "Failed to analyze resume. Please try again." 
        });
      }

      // Send email report
      let emailSent = false;
      try {
        emailSent = await sendAnalysisEmail(email, analysis, targetRole);
      } catch (emailError) {
        console.error("Email sending error:", emailError);
        // Don't fail the request if email fails - the user can still see results
      }

      res.json({
        success: true,
        analysis,
        emailSent,
      });
    } catch (error: any) {
      console.error("Analyze endpoint error:", error);
      res.status(500).json({ 
        error: error.message || "An unexpected error occurred" 
      });
    }
  });

  return httpServer;
}
