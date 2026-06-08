"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, ShoppingCart, Home, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type PropertyRow = {
  id: string;
  name: string;
  address: string;
  type: string;
  totalUnits: number;
  floorCount: number;
  status: string;
  rooms: any[];
  imageUrl?: string;
};

export default function HomePage() {
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("cart");
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => {
    fetch("/api/properties?status=active")
      .then((res) => res.json())
      .then((data) => {
        setProperties(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const addToCart = (id: string) => {
    if (cart.includes(id)) {
      toast({ title: "Already in cart", description: "This property is already in your cart" });
      return;
    }
    const newCart = [...cart, id];
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
    toast({ title: "Added to cart", description: "Property added to your favorites" });
  };

  const removeFromCart = (id: string) => {
    const newCart = cart.filter((c) => c !== id);
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const getPropertyImage = (type: string) => {
    const normalized = type.toLowerCase();
    if (normalized.includes("apartment")) return "/images/Room.jpg";
    if (normalized.includes("villa")) return "/images/Room1.jpg";
    if (normalized.includes("hostel")) return "/images/Room2.jpg";
    if (normalized.includes("studio")) return "/images/Room3.jpg";
    return "/images/Room4.jpg";
  };

  const filtered = properties.filter((p) =>
    (p.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (p.address || "").toLowerCase().includes(search.toLowerCase())
  );

  const cartItems = properties.filter((p) => cart.includes(p.id));

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <nav className="border-b bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Home className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold text-blue-900">RentalMS</span>
          </Link>
          <Link href="/cart">
            <Button variant="outline" className="relative">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Cart
              {cart.length > 0 && (
                <Badge className="ml-2 bg-blue-500 text-white">{cart.length}</Badge>
              )}
            </Button>
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-900 mb-2">Find Your Perfect Home</h1>
          <p className="text-muted-foreground">Browse available properties and find tenants</p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            [...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="h-32 bg-muted rounded animate-pulse mb-4" />
                  <div className="h-4 w-24 bg-muted rounded animate-pulse mb-2" />
                  <div className="h-3 w-full bg-muted rounded animate-pulse" />
                </CardContent>
              </Card>
            ))
          ) : filtered.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No properties found
            </div>
          ) : (
            filtered.map((property) => (
              <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-40 bg-muted relative">
                  <img
                    src={getPropertyImage(property.type)}
                    alt={property.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/images/Room4.jpg";
                    }}
                  />
                </div>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{property.name}</CardTitle>
                    <Badge className="bg-green-100 text-green-800">Available</Badge>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground gap-1">
                    <MapPin className="h-3 w-3" />
                    {property.address}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    <p className="text-sm"><span className="font-medium">Type:</span> {property.type}</p>
                    <p className="text-sm"><span className="font-medium">Units:</span> {property.totalUnits}</p>
                    <p className="text-sm"><span className="font-medium">Floors:</span> {property.floorCount}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/property/${property.id}`} className="flex-1">
                      <Button variant="outline" className="w-full">View Details</Button>
                    </Link>
                    <Button
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                      onClick={() => addToCart(property.id)}
                    >
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      {cart.includes(property.id) ? "Added" : "Add to Cart"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
                Your Cart ({cartItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {cartItems.map((property) => (
                  <div key={property.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{property.name}</p>
                      <p className="text-sm text-muted-foreground">{property.address}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/property/${property.id}`}>
                        <Button size="sm" variant="outline">View</Button>
                      </Link>
                      <Button size="sm" variant="destructive" onClick={() => removeFromCart(property.id)}>Remove</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
