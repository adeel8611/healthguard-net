import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import appCss from "../styles.css?url";
import { AuthProvider } from "@/lib/auth-context";
import { CartProvider } from "@/lib/cart-context";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">This page doesn't exist.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "health Care — Your friendly health companion" },
      { name: "description", content: "Track medicines, lab reports, doctor visits and check symptoms — all in one warm, friendly health app." },
      { name: "theme-color", content: "#f7c4b6" },
      { property: "og:title", content: "health Care — Your friendly health companion" },
      { property: "og:description", content: "Track medicines, lab reports, doctor visits and check symptoms — all in one warm, friendly health app." },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "health Care — Your friendly health companion" },
      { name: "twitter:description", content: "Track medicines, lab reports, doctor visits and check symptoms — all in one warm, friendly health app." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/4b7b2daa-c227-4ebb-878b-ea9baf6c6bcb/id-preview-ce861dce--244b3384-5ef2-4433-9ae1-3bbd920ec7fe.lovable.app-1777710141054.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/4b7b2daa-c227-4ebb-878b-ea9baf6c6bcb/id-preview-ce861dce--244b3384-5ef2-4433-9ae1-3bbd920ec7fe.lovable.app-1777710141054.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <AuthProvider>
      <CartProvider>
        <Outlet />
        <Toaster richColors position="top-center" />
      </CartProvider>
    </AuthProvider>
  );
}
