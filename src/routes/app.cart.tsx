import { createFileRoute } from "@tanstack/react-router";
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/app/cart")({ component: Cart });

function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    toast.success("Checkout functionality coming soon!");
    // TODO: Implement checkout logic
  };

  return (
    <div>
      <div className="bg-gradient-soft px-6 pt-10 pb-6 rounded-b-[2rem]">
        <h1 className="font-display font-extrabold text-2xl">Shopping Cart</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
        </p>
      </div>

      <div className="px-6 py-4">
        {cart.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag size={64} className="mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-semibold text-lg mb-2">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Browse medicines and add items to get started
            </p>
            <Link
              to="/app/medicines"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-2xl hover:opacity-95 transition"
            >
              Browse Medicines
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {cart.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onRemove={() => removeFromCart(item.id)}
                  onUpdateQuantity={(qty) => updateQuantity(item.id, qty)}
                />
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex justify-between items-center mb-4">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-bold text-lg">${cartTotal.toFixed(2)}</span>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-2xl shadow-glow flex items-center justify-center gap-2 mb-3"
              >
                Proceed to Checkout
                <ArrowRight size={18} />
              </button>

              <button
                onClick={() => {
                  if (confirm("Clear all items from cart?")) {
                    clearCart();
                    toast.success("Cart cleared");
                  }
                }}
                className="w-full bg-card text-destructive font-semibold py-3 rounded-2xl border border-border flex items-center justify-center gap-2"
              >
                <Trash2 size={16} />
                Clear Cart
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CartItem({
  item,
  onRemove,
  onUpdateQuantity,
}: {
  item: {
    id: string;
    name: string;
    generic_name: string | null;
    category: string | null;
    price?: number;
    quantity: number;
  };
  onRemove: () => void;
  onUpdateQuantity: (quantity: number) => void;
}) {
  const itemTotal = (item.price || 0) * item.quantity;

  return (
    <div className="bg-card p-4 rounded-2xl shadow-card">
      <div className="flex gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{item.name}</h3>
          <p className="text-xs text-muted-foreground">{item.generic_name}</p>
          <p className="text-xs text-muted-foreground">{item.category}</p>
          <div className="mt-2 font-bold text-primary">
            {item.price ? `$${item.price.toFixed(2)}` : "Price on request"}
          </div>
        </div>

        <div className="flex flex-col items-end justify-between">
          <button
            onClick={onRemove}
            className="p-1.5 text-muted-foreground hover:text-destructive transition"
          >
            <Trash2 size={16} />
          </button>

          <div className="flex items-center gap-2 bg-background rounded-xl p-1">
            <button
              onClick={() => onUpdateQuantity(item.quantity - 1)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-muted hover:bg-muted/80 transition"
            >
              <Minus size={14} />
            </button>
            <span className="w-8 text-center font-semibold text-sm">
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQuantity(item.quantity + 1)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-muted hover:bg-muted/80 transition"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>

      {itemTotal > 0 && (
        <div className="mt-3 pt-3 border-t border-border flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Item total</span>
          <span className="font-bold">${itemTotal.toFixed(2)}</span>
        </div>
      )}
    </div>
  );
}
