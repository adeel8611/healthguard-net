import { Heart } from "lucide-react";

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="bg-gradient-warm rounded-2xl flex items-center justify-center shadow-soft"
        style={{ width: size, height: size }}
      >
        <Heart className="text-primary-foreground fill-primary-foreground" size={size * 0.55} />
      </div>
      <span className="font-display font-bold text-lg tracking-tight">health Care</span>
    </div>
  );
}
