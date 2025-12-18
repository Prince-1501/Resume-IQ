import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FileUp, Upload, X, FileText, Star, AlertCircle, Lightbulb, Shield, CheckCircle, Loader2, Mail, ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { jobRoles, type ResumeAnalysisResult } from "@shared/schema";

const formSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  jobRole: z.string().optional(),
  customRole: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const loadingMessages = [
  "Extracting text from your resume...",
  "Analyzing your experience and skills...",
  "Evaluating resume structure...",
  "Checking ATS compatibility...",
  "Generating improvement suggestions...",
  "Preparing your personalized report..."
];

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysisResult | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      jobRole: "",
      customRole: "",
    },
  });

  const watchJobRole = form.watch("jobRole");

  const analyzeMutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (!file) throw new Error("Please upload a resume");

      const formData = new FormData();
      formData.append("resume", file);
      formData.append("email", data.email);
      if (data.jobRole) formData.append("jobRole", data.jobRole);
      if (data.customRole) formData.append("customRole", data.customRole);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to analyze resume");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setAnalysisResult(data.analysis);
      setEmailSent(data.emailSent);
      toast({
        title: "Analysis Complete",
        description: "Your resume has been analyzed successfully!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === "application/pdf") {
      setFile(droppedFile);
      setAnalysisResult(null);
      setEmailSent(false);
    } else {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
    }
  }, [toast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
      setAnalysisResult(null);
      setEmailSent(false);
    } else if (selectedFile) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
    }
  };

  const removeFile = () => {
    setFile(null);
    setAnalysisResult(null);
    setEmailSent(false);
  };

  const onSubmit = (data: FormData) => {
    if (!file) {
      toast({
        title: "No resume uploaded",
        description: "Please upload your resume first",
        variant: "destructive",
      });
      return;
    }

    setLoadingMessageIndex(0);
    const interval = setInterval(() => {
      setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 2500);

    analyzeMutation.mutate(data, {
      onSettled: () => clearInterval(interval),
    });
  };

  const resetForm = () => {
    setFile(null);
    setAnalysisResult(null);
    setEmailSent(false);
    form.reset();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight" data-testid="text-app-title">ResumeIQ</h1>
              <p className="text-xs text-muted-foreground">AI Resume Analyzer</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!analysisResult ? (
          <div className="space-y-12">
            <section className="text-center space-y-4">
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight" data-testid="text-hero-title">
                Get Your Resume Analyzed by AI
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Upload your resume, select a job role, and receive instant AI-powered feedback with a detailed score and improvement suggestions sent to your email.
              </p>
            </section>

            <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card className="overflow-visible">
                  <CardContent className="p-6 sm:p-8">
                    <div className="space-y-6">
                      <div>
                        <Label className="text-base font-semibold mb-3 block">Upload Your Resume</Label>
                        <div
                          className={`relative border-2 border-dashed rounded-lg p-8 sm:p-12 text-center transition-all duration-200 cursor-pointer ${
                            isDragOver
                              ? "border-primary bg-primary/5"
                              : file
                              ? "border-chart-2 bg-chart-2/5"
                              : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30"
                          }`}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => !file && document.getElementById("file-input")?.click()}
                          data-testid="dropzone-upload"
                        >
                          <input
                            id="file-input"
                            type="file"
                            accept=".pdf"
                            className="hidden"
                            onChange={handleFileChange}
                            data-testid="input-file"
                          />
                          
                          {file ? (
                            <div className="flex items-center justify-center gap-4">
                              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-chart-2/10">
                                <FileText className="w-6 h-6 text-chart-2" />
                              </div>
                              <div className="text-left">
                                <p className="font-medium" data-testid="text-filename">{file.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {(file.size / 1024).toFixed(1)} KB
                                </p>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeFile();
                                }}
                                className="ml-auto"
                                data-testid="button-remove-file"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mx-auto">
                                <Upload className="w-8 h-8 text-muted-foreground" />
                              </div>
                              <div>
                                <p className="text-base font-medium">
                                  Drag and drop your resume here
                                </p>
                                <p className="text-sm text-muted-foreground mt-1">
                                  or click to browse (PDF only)
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="overflow-visible">
                  <CardContent className="p-6 sm:p-8">
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                          control={form.control}
                          name="jobRole"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-base font-semibold">Target Job Role (Optional)</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-job-role">
                                    <SelectValue placeholder="Select a job role for targeted feedback" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {jobRoles.map((role) => (
                                    <SelectItem key={role} value={role} data-testid={`option-role-${role.toLowerCase().replace(/\s+/g, '-')}`}>
                                      {role}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {watchJobRole === "Other" && (
                          <FormField
                            control={form.control}
                            name="customRole"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Specify Your Role</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="e.g., DevOps Engineer, UX Designer"
                                    {...field}
                                    data-testid="input-custom-role"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}

                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-base font-semibold">Your Email Address</FormLabel>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="Enter your email for the detailed report"
                                  {...field}
                                  data-testid="input-email"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <Button
                          type="submit"
                          size="lg"
                          className="w-full"
                          disabled={!file || analyzeMutation.isPending}
                          data-testid="button-analyze"
                        >
                          {analyzeMutation.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Analyzing...
                            </>
                          ) : (
                            <>
                              <FileUp className="w-4 h-4 mr-2" />
                              Analyze My Resume
                            </>
                          )}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="overflow-visible">
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-4">How it works</h3>
                    <div className="space-y-4">
                      {[
                        { step: 1, title: "Upload Resume", desc: "Drop your PDF resume" },
                        { step: 2, title: "Select Role", desc: "Choose your target job" },
                        { step: 3, title: "Get Analysis", desc: "Receive AI-powered feedback" },
                      ].map((item) => (
                        <div key={item.step} className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold shrink-0">
                            {item.step}
                          </div>
                          <div>
                            <p className="font-medium">{item.title}</p>
                            <p className="text-sm text-muted-foreground">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="overflow-visible bg-primary/5 border-primary/20">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <h3 className="font-semibold">Email Report</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Get a comprehensive analysis report delivered directly to your inbox
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {emailSent && (
              <Card className="overflow-visible bg-chart-2/5 border-chart-2/30">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-chart-2/20">
                      <CheckCircle className="w-6 h-6 text-chart-2" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg" data-testid="text-email-success">
                        Your detailed resume report has been sent to your email successfully.
                      </h3>
                      <p className="text-muted-foreground">
                        Check your inbox for the complete analysis with actionable tips.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="text-center space-y-6">
              <div className="inline-flex items-center justify-center">
                <div className="relative">
                  <div className="w-40 h-40 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
                      <div className="text-center">
                        <span className="text-5xl font-bold" data-testid="text-score">{analysisResult.score}</span>
                        <span className="text-2xl text-muted-foreground">/100</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold">Your Resume Score</h2>
                <p className="text-muted-foreground mt-1">
                  {analysisResult.score >= 80
                    ? "Excellent! Your resume is well-optimized."
                    : analysisResult.score >= 60
                    ? "Good foundation, with room for improvement."
                    : "Your resume needs significant improvements."}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="overflow-visible">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-chart-2/10">
                      <Star className="w-5 h-5 text-chart-2" />
                    </div>
                    <h3 className="font-semibold text-lg">Strengths</h3>
                  </div>
                  <ul className="space-y-3">
                    {analysisResult.strengths.map((strength, index) => (
                      <li key={index} className="flex items-start gap-2" data-testid={`text-strength-${index}`}>
                        <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 shrink-0" />
                        <span className="text-sm">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="overflow-visible">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-destructive/10">
                      <AlertCircle className="w-5 h-5 text-destructive" />
                    </div>
                    <h3 className="font-semibold text-lg">Missing Skills</h3>
                  </div>
                  <ul className="space-y-3">
                    {analysisResult.missingSkills.map((skill, index) => (
                      <li key={index} className="flex items-start gap-2" data-testid={`text-missing-${index}`}>
                        <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                        <span className="text-sm">{skill}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="overflow-visible">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-chart-4/10">
                      <Lightbulb className="w-5 h-5 text-chart-4" />
                    </div>
                    <h3 className="font-semibold text-lg">Improvement Suggestions</h3>
                  </div>
                  <ul className="space-y-3">
                    {analysisResult.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start gap-2" data-testid={`text-suggestion-${index}`}>
                        <Lightbulb className="w-4 h-4 text-chart-4 mt-0.5 shrink-0" />
                        <span className="text-sm">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="overflow-visible">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                      <Shield className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg">ATS Optimization</h3>
                  </div>
                  <ul className="space-y-3">
                    {analysisResult.atsFeedback.map((feedback, index) => (
                      <li key={index} className="flex items-start gap-2" data-testid={`text-ats-${index}`}>
                        <Shield className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        <span className="text-sm">{feedback}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card className="overflow-visible">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">Overall Summary</h3>
                <p className="text-muted-foreground" data-testid="text-summary">
                  {analysisResult.overallSummary}
                </p>
              </CardContent>
            </Card>

            <div className="flex justify-center">
              <Button
                onClick={resetForm}
                variant="outline"
                size="lg"
                data-testid="button-analyze-another"
              >
                <FileUp className="w-4 h-4 mr-2" />
                Analyze Another Resume
              </Button>
            </div>
          </div>
        )}

        {analyzeMutation.isPending && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <Card className="w-full max-w-md mx-4 overflow-visible">
              <CardContent className="p-8 text-center space-y-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-muted mx-auto relative">
                    <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2" data-testid="text-loading-title">
                    Analyzing Your Resume
                  </h3>
                  <p className="text-muted-foreground" data-testid="text-loading-message">
                    {loadingMessages[loadingMessageIndex]}
                  </p>
                </div>
                <Progress value={(loadingMessageIndex + 1) * (100 / loadingMessages.length)} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  This usually takes 15-30 seconds
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <footer className="border-t mt-16 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>ResumeIQ - AI Resume Analyzer</p>
          <p className="mt-1">Helping job seekers improve their resumes with AI-powered feedback</p>
        </div>
      </footer>
    </div>
  );
}
