import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface UploadAreaProps {
  onUploadComplete?: () => void;
}

export default function UploadArea({ onUploadComplete }: UploadAreaProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      return apiRequest("POST", "/api/cvs/upload", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cvs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "CV uploaded and processed successfully",
      });
      onUploadComplete?.();
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.message || "Failed to upload CV",
      });
    },
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      handleFiles(files);
    }
  };

  const handleFiles = (files: File[]) => {
    files.forEach((file) => {
      if (file.type === "application/pdf" || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        if (file.size <= 10 * 1024 * 1024) { // 10MB limit
          uploadMutation.mutate(file);
        } else {
          toast({
            variant: "destructive",
            title: "File too large",
            description: `${file.name} exceeds the 10MB limit`,
          });
        }
      } else {
        toast({
          variant: "destructive",
          title: "Invalid file type",
          description: `${file.name} is not a supported file type. Please upload PDF or DOCX files.`,
        });
      }
    });
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-card rounded-lg border border-border p-8">
      <div
        className={cn(
          "drag-drop-area border-2 border-dashed border-border rounded-lg p-12 text-center transition-all",
          isDragOver && "dragover",
          uploadMutation.isPending && "opacity-50 pointer-events-none"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-testid="upload-area"
      >
        <div className="mb-4">
          <i className="fas fa-cloud-upload-alt text-6xl text-muted-foreground"></i>
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2">
          {uploadMutation.isPending ? "Processing..." : "Drop your CV files here"}
        </h3>
        <p className="text-muted-foreground mb-4">Support for PDF and DOCX files up to 10MB each</p>
        
        {uploadMutation.isPending ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="loading-spinner"></div>
            <span>Uploading and processing...</span>
          </div>
        ) : (
          <button
            onClick={openFileDialog}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            data-testid="button-browse-files"
          >
            <i className="fas fa-folder-open mr-2"></i>
            Browse Files
          </button>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx"
          onChange={handleFileSelect}
          className="hidden"
          data-testid="input-file-upload"
        />
      </div>
    </div>
  );
}
