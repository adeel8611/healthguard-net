import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, X, File } from "lucide-react";

interface UploadFormProps {
  category: "dresses" | "cars" | "accessories";
  onUploadSuccess?: () => void;
}

interface FilePreview {
  file: File;
  preview?: string;
  type: "image" | "document" | "text";
}

export function UploadForm({ category, onUploadSuccess }: UploadFormProps) {
  const [files, setFiles] = useState<FilePreview[]>([]);
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getFileType = (file: File): "image" | "document" | "text" => {
    if (file.type.startsWith("image/")) return "image";
    if (
      file.type === "text/plain" ||
      file.name.endsWith(".txt") ||
      file.name.endsWith(".csv") ||
      file.name.endsWith(".json")
    )
      return "text";
    return "document";
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.currentTarget.files;
    if (!selectedFiles) return;

    const newFiles: FilePreview[] = [];
    for (const file of Array.from(selectedFiles)) {
      const type = getFileType(file);
      const preview =
        type === "image" ? URL.createObjectURL(file) : undefined;

      newFiles.push({ file, preview, type });
    }

    setFiles((prev) => [...prev, ...newFiles]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const updated = [...prev];
      if (updated[index].preview) URL.revokeObjectURL(updated[index].preview!);
      updated.splice(index, 1);
      return updated;
    });
  };

  const uploadFiles = async () => {
    if (files.length === 0) {
      toast.error("Please select files to upload");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const sessionId = crypto.randomUUID();
      const uploadedFiles = [];

      for (let i = 0; i < files.length; i++) {
        const { file, type } = files[i];
        const fileExtension = file.name.split(".").pop() || "unknown";
        const timestamp = Date.now();
        const path = `anonymous/${category}/${timestamp}-${crypto.randomUUID()}.${fileExtension}`;

        const { error } = await supabase.storage
          .from("product-images")
          .upload(path, file);

        if (error) {
          toast.error(`Failed to upload ${file.name}: ${error.message}`);
          setUploading(false);
          return;
        }

        const { data: publicData } = supabase.storage
          .from("product-images")
          .getPublicUrl(path);

        uploadedFiles.push({
          name: file.name,
          size: file.size,
          type,
          url: publicData.publicUrl,
          path,
        });

        setUploadProgress(Math.round(((i + 1) / files.length) * 100));
      }

      // Store metadata in database
      const { error: dbError } = await supabase.from("anonymous_uploads").insert({
        category,
        session_id: sessionId,
        description: description || null,
        files_count: uploadedFiles.length,
        files_metadata: uploadedFiles,
        uploaded_at: new Date().toISOString(),
      });

      if (dbError) {
        toast.error("Files uploaded but failed to save metadata");
        console.error("DB Error:", dbError);
      } else {
        toast.success(
          `Successfully uploaded ${uploadedFiles.length} file(s)!`
        );
        setFiles([]);
        setDescription("");
        onUploadSuccess?.();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      toast.error(`Upload failed: ${message}`);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center hover:border-gray-400 hover:bg-gray-50 transition-colors">
        <div className="mb-4 flex justify-center">
          <File className="h-12 w-12 text-gray-400" />
        </div>
        <p className="mb-2 text-sm font-medium text-gray-700">
          Drag files here or click to browse
        </p>
        <p className="mb-4 text-xs text-gray-500">
          Images, documents, and text files supported
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          accept="image/*,.txt,.pdf,.doc,.docx,.xls,.xlsx,.csv,.json"
          className="hidden"
        />
        <Button
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          Select Files
        </Button>
      </div>

      {files.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-medium text-gray-900">
            Files to upload ({files.length})
          </h3>
          <div className="space-y-2">
            {files.map((filePreview, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-3 bg-gray-50"
              >
                <div className="flex items-center gap-3 flex-1">
                  {filePreview.preview ? (
                    <img
                      src={filePreview.preview}
                      alt={filePreview.file.name}
                      className="h-10 w-10 rounded object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded bg-gray-200 flex items-center justify-center">
                      <File className="h-5 w-5 text-gray-500" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {filePreview.file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(filePreview.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  disabled={uploading}
                  className="text-gray-400 hover:text-red-500 disabled:opacity-50"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="description">
          Description (optional)
        </Label>
        <Textarea
          id="description"
          placeholder="Add any details about your upload..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={uploading}
          rows={3}
        />
      </div>

      {uploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Uploading...</span>
            <span className="font-medium">{uploadProgress}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Button
          onClick={uploadFiles}
          disabled={uploading || files.length === 0}
          className="flex-1"
        >
          {uploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            `Upload ${files.length > 0 ? files.length : 0} File${files.length !== 1 ? "s" : ""}`
          )}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setFiles([]);
            setDescription("");
          }}
          disabled={uploading}
        >
          Clear
        </Button>
      </div>
    </div>
  );
}
