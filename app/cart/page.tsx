"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Home, MapPin, Phone, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type PropertyRow = {
  id: string;
  name: string;
  address: string;
  type: string;
  totalUnits: number;
  floorCount: number;
  status: string;
};

export default function CartPage() {
  const [cart, setCart] = useState<string[]>([]);
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("cart");
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (cart.length === 0) {
      setProperties([]);
      setLoading(false);
      return;
    }
    fetch("/api/properties?status=active")
      .then((res) => res.json())
      .then((data) => {
        const all = Array.isArray(data) ? data : [];
        setProperties(all.filter((p: PropertyRow) => cart.includes(p.id)));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [cart]);

  const removeFromCart = (id: string) => {
    const newCart = cart.filter((c) => c !== id);
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
    toast({ title: "Removed", description: "Property removed from cart" });
  };

  const clearCart = () => {
    setCart([]);
    localStorage.setItem("cart", JSON.stringify([]));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <nav className="border-b bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Home className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold text-blue-900">RentalMS</span>
          </Link>
          <h1 className="text-xl font-semibold text-blue-900">Your Cart</h1>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="h-16 bg-muted rounded animate-pulse" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">Your cart is empty</p>
              <Link href="/">
                <Button className="bg-blue-500 hover:bg-blue-600 text-white">Browse Properties</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">{properties.length} property(ies) in your cart</p>
              <Button variant="destructive" onClick={clearCart}>Clear Cart</Button>
            </div>
            <div className="grid gap-4">
              {properties.map((property) => (
                <Card key={property.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-blue-900">{property.name}</h3>
                        <div className="flex items-center text-sm text-muted-foreground gap-1 mt-1">
                          <MapPin className="h-3 w-3" />
                          {property.address}
                        </div>
                        <p className="text-sm mt-1">
                          <span className="font-medium">Type:</span> {property.type} | <span className="font-medium">Units:</span> {property.totalUnits} | <span className="font-medium">Floors:</span> {property.floorCount}
                        </p>
                        <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          <span>Landlord: landlord@rentalms.com | +254 700 000 000</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <Link href={`/property/${property.id}`}>
                          <Button size="sm" variant="outline">View Details</Button>
                        </Link>
                        <Button size="sm" variant="destructive" onClick={() => removeFromCart(property.id)}>
                          <Trash2 className="h-3 w-3 mr-1" /> Remove
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Next Steps</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Contact the landlord using the info above to arrange a visit or request to rent.
                  Once approved, the admin will add you as a tenant in the system.
                </p>
                <Button className="bg-blue-500 hover:bg-blue-600 text-white" onClick={() => window.print()}>
                  Print Contact List
                </Button>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
