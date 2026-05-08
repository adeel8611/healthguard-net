import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { Download, File, Image } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React from "react";

export const Route = createFileRoute("/recent-uploads")({
  validateSearch: (search: Record<string, any>) => ({
    category: search.category as "dresses" | "cars" | "accessories" | undefined,
  }),
  component: RecentUploadsPage,
});

interface AnonymousUpload {
  id: string
  category: string
  description: string | null
  files_count: number
  files_metadata: Array<{
    name: string
    type: "image" | "document" | "text"
    url: string
    size: number
  }>
  uploaded_at: string
}

function RecentUploadsPage() {
  const [activeCategory, setActiveCategory] = React.useState<
    "all" | "dresses" | "cars" | "accessories"
  >("all");

  const { data: uploads = [], isLoading } = useQuery({
    queryKey: ["recent-uploads", activeCategory],
    queryFn: async () => {
      let query = supabase
        .from("anonymous_uploads")
        .select("*")
        .order("uploaded_at", { ascending: false })
        .limit(50);

      if (activeCategory !== "all") {
        query = query.eq("category", activeCategory);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data as unknown as AnonymousUpload[]) || [];
    },
  });

  const categoryLabel: Record<string, string> = {
    dresses: "Dresses",
    cars: "Cars",
    accessories: "Accessories",
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Header />

      <div className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Recent Uploads
            </h1>
            <p className="text-gray-600">
              Browse the latest items shared by the community
            </p>
          </div>

          {/* Category Filter */}
          <Tabs
            defaultValue="all"
            onValueChange={(v) =>
              setActiveCategory(v as "all" | "dresses" | "cars" | "accessories")
            }
            className="mb-8"
          >
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="dresses">Dresses</TabsTrigger>
              <TabsTrigger value="cars">Cars</TabsTrigger>
              <TabsTrigger value="accessories">Accessories</TabsTrigger>
            </TabsList>

            <TabsContent value={activeCategory} className="space-y-6">
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block">
                    <div className="h-8 w-8 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
                  </div>
                  <p className="mt-4 text-gray-600">Loading uploads...</p>
                </div>
              ) : uploads.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                  <File className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No uploads yet in this category</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {uploads.map((upload) => (
                    <div
                      key={upload.id}
                      className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                              {categoryLabel[upload.category] || upload.category}
                            </span>
                            <span className="text-sm text-gray-500">
                              {upload.files_count} file
                              {upload.files_count > 1 ? "s" : ""}
                            </span>
                          </div>
                          {upload.description && (
                            <p className="text-gray-700 mb-2">
                              {upload.description}
                            </p>
                          )}
                          <p className="text-xs text-gray-500">
                            {format(new Date(upload.uploaded_at), "PPpp")}
                          </p>
                        </div>
                      </div>

                      {/* Files Preview */}
                      <div className="space-y-2">
                        {upload.files_metadata.map((file, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200 hover:bg-gray-100 transition-colors"
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              {file.type === "image" ? (
                                <img
                                  src={file.url}
                                  alt={file.name}
                                  className="h-10 w-10 rounded object-cover flex-shrink-0"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded bg-gray-200 flex items-center justify-center flex-shrink-0">
                                  <File className="h-5 w-5 text-gray-600" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {file.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {(file.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-shrink-0 text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded transition-colors"
                              title="Download file"
                            >
                              <Download className="h-5 w-5" />
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Footer />
    </div>
  );
}
