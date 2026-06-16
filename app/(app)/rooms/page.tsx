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
import { PlusCircle, Search } from "lucide-react";
import { Room, Bed } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { RoomGrid } from "@/components/rooms/room-grid";

type RoomRow = {
  id: string;
  roomNumber: string;
  floor: number;
  type: string;
  capacity: number;
  monthlyRent: number;
  status: string;
  propertyId: string;
  property?: { id: string; name: string };
  beds: Bed[];
};

export default function RoomsPage() {
  const [rooms, setRooms] = useState<RoomRow[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [rRes, pRes] = await Promise.all([fetch("/api/rooms"), fetch("/api/properties")]);
      const rText = await rRes.text();
      const pText = await pRes.text();
      const rParsed = rText ? JSON.parse(rText) : [];
      setRooms(Array.isArray(rParsed) ? rParsed : []);
      setProperties(Array.isArray(pText ? JSON.parse(pText) : []) ? JSON.parse(pText) : []);
    } catch {
      toast({ title: "Error", description: "Failed to fetch data" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = rooms.filter((r) =>
    (r.roomNumber || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Rooms</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Room
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[75vh] w-full sm:w-[640px] overflow-auto">
            <DialogHeader>
              <DialogTitle>Add New Room</DialogTitle>
            </DialogHeader>
            <RoomForm
              properties={properties}
              onSuccess={() => { setOpen(false); load(); }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative w-64">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search rooms..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8"
        />
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-48 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No rooms found</p>
          ) : (
            <RoomGrid rooms={filtered as Room[]} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function RoomForm({ properties, onSuccess }: { properties: any[]; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    roomNumber: "",
    floor: "",
    type: "",
    capacity: "",
    monthlyRent: "",
    propertyId: "",
    description: "",
    images: [] as string[],
  });
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const body = {
        roomNumber: formData.roomNumber,
        floor: Number(formData.floor),
        type: formData.type,
        capacity: Number(formData.capacity),
        monthlyRent: Number(formData.monthlyRent),
        propertyId: formData.propertyId,
        status: "vacant",
        description: formData.description,
        images: formData.images || [],
      };

      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (res.ok) {
        toast({ title: "Created", description: "Room created" });
        onSuccess();
      } else {
        toast({ title: "Error", description: result.error || "Failed to create room" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to create room" });
    }
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("images", f));
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (data.urls) {
        setFormData((prev) => ({ ...prev, images: [...(prev.images || []), ...data.urls] }));
      } else {
        toast({ title: "Upload failed" });
      }
    } catch (err) {
      toast({ title: "Upload failed" });
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url: string) => {
    setFormData((prev) => ({ ...prev, images: (prev.images || []).filter((u) => u !== url) }));
  };

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <div>
        <Label htmlFor="roomNumber">Room Number *</Label>
        <Input id="roomNumber" value={formData.roomNumber} onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })} required className="h-8" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="floor">Floor *</Label>
          <Input id="floor" type="number" value={formData.floor} onChange={(e) => setFormData({ ...formData, floor: e.target.value })} required className="h-8" />
        </div>
        <div>
          <Label htmlFor="capacity">Capacity *</Label>
          <Input id="capacity" type="number" value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} required className="h-8" />
        </div>
      </div>
      <div>
        <Label htmlFor="type">Room Type *</Label>
        <Input id="type" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} placeholder="Single, Double, Dorm" required className="h-8" />
      </div>
      <div>
        <Label htmlFor="monthlyRent">Monthly Rent *</Label>
        <Input id="monthlyRent" type="number" value={formData.monthlyRent} onChange={(e) => setFormData({ ...formData, monthlyRent: e.target.value })} required className="h-8" />
      </div>
      <div>
        <Label htmlFor="propertyId">Property *</Label>
        <select
          id="propertyId"
          value={formData.propertyId}
          onChange={(e) => setFormData({ ...formData, propertyId: e.target.value })}
          className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          required
        >
          <option value="">Select Property</option>
          {properties.map((p: any) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <textarea id="description" rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="mt-1 w-full rounded-md border border-input px-2 py-1 text-sm" />
      </div>
      <div>
        <Label htmlFor="images">Images</Label>
        <input id="images" type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} className="mt-1" />
        {uploading && <div className="text-sm text-muted-foreground">Uploading...</div>}
        <div className="mt-2 flex gap-2 flex-wrap">
          {(formData.images || []).map((url) => (
            <div key={url} className="relative w-16 h-16 rounded overflow-hidden border">
              <img src={url} alt="preview" className="object-cover w-full h-full" />
              <button type="button" onClick={() => removeImage(url)} className="absolute top-0 right-0 bg-black/50 text-white text-xs px-1 leading-none">×</button>
            </div>
          ))}
        </div>
      </div>
      <Button type="submit" className="w-full py-1">Add Room</Button>
    </form>
  );
}
