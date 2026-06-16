"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PlusCircle, Search, Trash2 } from "lucide-react";
import { Property } from "@/types";
import { useToast } from "@/hooks/use-toast";

type PropertyRow = {
  id: string;
  name: string;
  address: string;
  totalUnits: number;
  floorCount: number;
  status: string;
};

export default function PropertiesPage() {
  const [items, setItems] = useState<PropertyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/properties");
      const text = await res.text();
      const data = text ? JSON.parse(text) : [];
      setItems(Array.isArray(data) ? data : []);
    } catch {
      toast({ title: "Error", description: "Failed to fetch properties" });
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this property?")) return;
    try {
      const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast({ title: "Deleted", description: "Property deleted" });
        setItems((prev) => prev.filter((p) => p.id !== id));
      }
    } catch {
      toast({ title: "Error", description: "Delete failed" });
    }
  };

  const filtered = items.filter((p) =>
    (p.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Properties</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Property
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Property</DialogTitle>
            </DialogHeader>
            <PropertyForm onSuccess={() => { setOpen(false); load(); }} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative w-64">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search properties..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8"
        />
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No properties found</p>
          ) : (
            <div className="space-y-3">
              {filtered.map((property) => (
                <div
                  key={property.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <h3 className="font-semibold">{property.name}</h3>
                    <p className="text-sm text-muted-foreground">{property.address}</p>
                    <p className="text-sm">
                      Units: {property.totalUnits} | Floors: {property.floorCount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={property.status === "active" ? "success" : "secondary"}>
                      {property.status}
                    </Badge>
                    <Button variant="destructive" size="icon" onClick={() => handleDelete(property.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PropertyForm({ onSuccess }: { onSuccess: () => void }) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [type, setType] = useState("");
  const [totalUnits, setTotalUnits] = useState("");
  const [floorCount, setFloorCount] = useState("");
  const { toast } = useToast();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, address, type, totalUnits: Number(totalUnits), floorCount: Number(floorCount) }),
      });
      if (res.ok) {
        toast({ title: "Created", description: "Property created" });
        onSuccess();
      }
    } catch {
      toast({ title: "Error", description: "Failed to create property" });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <Label htmlFor="address">Address</Label>
        <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required />
      </div>
      <div>
        <Label htmlFor="type">Type</Label>
        <Input id="type" value={type} onChange={(e) => setType(e.target.value)} placeholder="Apartment, Hostel" required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="totalUnits">Total Units</Label>
          <Input id="totalUnits" type="number" value={totalUnits} onChange={(e) => setTotalUnits(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="floorCount">Floor Count</Label>
          <Input id="floorCount" type="number" value={floorCount} onChange={(e) => setFloorCount(e.target.value)} required />
        </div>
      </div>
      <Button type="submit" className="w-full">Add Property</Button>
    </form>
  );
}
