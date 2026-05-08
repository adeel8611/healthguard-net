import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { Sparkles, Search, User as UserIcon, LogOut, Upload } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const { user, signOut, isVendor } = useAuth();
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center gap-6 px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-clay-gradient text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">RentX</span>
        </Link>
        <nav className="hidden flex-1 items-center gap-6 text-sm md:flex">
          <Link to="/browse" className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>Browse</Link>
          <Link to="/categories" className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>Categories</Link>
          <Link to="/how-it-works" className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>How it works</Link>
          <Link to="/upload" search={{ category: undefined }} className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>Share</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link to="/upload" search={{ category: undefined }} className="hidden md:block">
            <Button variant="ghost" size="icon" aria-label="Upload"><Upload className="h-4 w-4" /></Button>
          </Link>
          <Link to="/browse" className="hidden md:block">
            <Button variant="ghost" size="icon" aria-label="Search"><Search className="h-4 w-4" /></Button>
          </Link>
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="rounded-full">
                  <UserIcon className="mr-2 h-4 w-4" />
                  Account
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem asChild><Link to="/account">My account</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/bookings">My bookings</Link></DropdownMenuItem>
                {isVendor ? (
                  <DropdownMenuItem asChild><Link to="/vendor">Vendor dashboard</Link></DropdownMenuItem>
                ) : (
                  <DropdownMenuItem asChild><Link to="/become-vendor">Become a vendor</Link></DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut()}>
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
