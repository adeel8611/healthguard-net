import { createFileRoute } from "@tanstack/react-router";
import { UploadForm } from "@/components/UploadForm";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import React from "react";

const categories = [
  {
    id: "dresses",
    name: "Dresses",
    description: "Upload dress images, descriptions, and details",
  },
  {
    id: "cars",
    name: "Cars",
    description: "Upload car photos, specs, and information",
  },
  {
    id: "accessories",
    name: "Accessories",
    description: "Upload accessory images and details",
  },
];

export const Route = createFileRoute("/upload")({
  validateSearch: (search: Record<string, any>) => ({
    category: search.category as "dresses" | "cars" | "accessories" | undefined,
  }),
  component: UploadPage,
});

function UploadPage() {
  const search = Route.useSearch();
  const [selectedCategory, setSelectedCategory] = React.useState<
    "dresses" | "cars" | "accessories"
  >((search.category as "dresses" | "cars" | "accessories") || "dresses");

  const selectedCategoryData = categories.find((c) => c.id === selectedCategory);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Header />

      <div className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Upload Your Items
            </h1>
            <p className="text-gray-600">
              Share your items with the community. No account needed!
            </p>
          </div>

          {/* Category Selection */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              What are you uploading?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() =>
                    setSelectedCategory(
                      category.id as "dresses" | "cars" | "accessories"
                    )
                  }
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    selectedCategory === category.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-600">{category.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Upload Form */}
          <div className="bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Upload Files to {selectedCategoryData?.name}
            </h2>
            <UploadForm
              category={selectedCategory}
              onUploadSuccess={() => {
                // Could add redirect or success message here
              }}
            />
          </div>

          {/* Info Box */}
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">
              📤 Upload Tips
            </h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>✓ Upload images, documents, or text files</li>
              <li>✓ Add multiple files at once</li>
              <li>✓ Include a description for better visibility</li>
              <li>✓ No sign-up required</li>
              <li>✓ Your uploads are immediately visible to others</li>
            </ul>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
