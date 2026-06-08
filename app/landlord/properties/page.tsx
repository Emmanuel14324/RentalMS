"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Trash2, Edit, Home, MapPin, ExternalLink, Upload, X, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";
import { getStatusColor } from "@/lib/utils";

type PropertyRow = {
  id: string;
  name: string;
  address: string;
  type: string;
  totalUnits: number;
  floorCount: number;
  status: string;
  description: string | null;
  imageUrl?: string | null;
  landlordName: string;
  landlordPhone: string;
  landlordEmail: string;
};

export default function LandlordPropertiesPage() {
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editProperty, setEditProperty] = useState<PropertyRow | null>(null);
  const { toast } = useToast();
  const { data: session } = useSession();

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/properties");
      const text = await res.text();
      const data = text ? JSON.parse(text) : [];
      const arr = Array.isArray(data) ? data : [];
      const enriched = arr.map((p: any) => ({
        ...p,
        landlordName: p.landlordName || session?.user?.name || "Landlord",
        landlordPhone: p.landlordPhone || "+254 700 000 000",
        landlordEmail: p.landlordEmail || session?.user?.email || "landlord@rentalms.com",
      }));
      setProperties(enriched);
    } catch {
      toast({ title: "Error", description: "Failed to fetch properties" });
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this property? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast({ title: "Deleted", description: "Property removed" });
        setProperties((prev) => prev.filter((p) => p.id !== id));
      } else {
        toast({ title: "Error", description: "Delete failed" });
      }
    } catch {
      toast({ title: "Error", description: "Delete failed" });
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast({ title: "Updated", description: `Property marked as ${newStatus}` });
        setProperties((prev) => prev.map((p) => p.id === id ? { ...p, status: newStatus } : p));
      } else {
        toast({ title: "Error", description: "Update failed" });
      }
    } catch {
      toast({ title: "Error", description: "Update failed" });
    }
  };

  const filtered = properties.filter((p) =>
    (p.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (p.address || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-blue-900">My Properties</h2>
          <p className="text-sm text-muted-foreground">Manage your rental listings - view, edit status, and update details</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-500 hover:bg-blue-600 text-white">
              <Plus className="mr-2 h-4 w-4" />
              Add Property
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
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
          placeholder="Search my properties..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8"
        />
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 w-full bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Home className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No properties yet. Add your first rental!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((property) => (
                <Card key={property.id} className="border-blue-100">
                  <CardContent className="pt-6">
                    <div className="flex gap-4">
                      {property.imageUrl ? (
                        <img
                          src={property.imageUrl}
                          alt={property.name}
                          className="w-32 h-32 rounded-lg object-cover border"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center flex-shrink-0">
                          <Home className="h-8 w-8 text-blue-300" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-lg text-blue-900 truncate">{property.name}</h3>
                            <div className="flex items-center text-sm text-muted-foreground gap-1 mt-1">
                              <MapPin className="h-3 w-3 flex-shrink-0" />
                              <span className="truncate">{property.address}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Select
                              value={property.status}
                              onValueChange={(val) => handleStatusChange(property.id, val)}
                            >
                              <SelectTrigger className={`w-28 h-7 text-xs border ${getStatusColor(property.status)}`}>
                                <SelectValue placeholder="Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">
                                  <span className="flex items-center gap-1">
                                    <CheckCircle2 className="h-3 w-3 text-green-600" /> Active
                                  </span>
                                </SelectItem>
                                <SelectItem value="occupied">
                                  <span className="flex items-center gap-1">
                                    <XCircle className="h-3 w-3 text-red-600" /> Occupied
                                  </span>
                                </SelectItem>
                                <SelectItem value="inactive">
                                  <span className="flex items-center gap-1">
                                    <XCircle className="h-3 w-3 text-gray-600" /> Inactive
                                  </span>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                          {property.description || "No description provided"}
                        </p>
                        <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                          <div className="text-sm">
                            <span className="font-medium">{property.type}</span>
                            <span className="text-muted-foreground"> • {property.totalUnits} units • {property.floorCount} floors</span>
                          </div>
                          <div className="flex gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button size="sm" variant="outline" onClick={() => setEditProperty(property)}>
                                  <Edit className="h-3 w-3 mr-1" /> Edit
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Edit Property</DialogTitle>
                                </DialogHeader>
                                <PropertyForm
                                  property={property}
                                  onSuccess={() => { setEditProperty(null); load(); }}
                                />
                              </DialogContent>
                            </Dialog>
                            <Link href={`/property/${property.id}`}>
                              <Button size="sm" variant="ghost">
                                <ExternalLink className="h-3 w-3 mr-1" /> View
                              </Button>
                            </Link>
                            <Button size="sm" variant="ghost" onClick={() => handleDelete(property.id)}>
                              <Trash2 className="h-3 w-3 text-red-500" />
                            </Button>
                          </div>
                        </div>
                        <div className="mt-2 pt-2 border-t text-xs text-muted-foreground">
                          <span className="font-medium text-foreground">Contact:</span> {property.landlordName} • {property.landlordPhone} • {property.landlordEmail}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PropertyForm({ property, onSuccess }: { property?: PropertyRow; onSuccess: () => void }) {
  const initialImages = property?.imageUrl ? (Array.isArray(property.imageUrl) ? property.imageUrl : [property.imageUrl]) : [];
  const [formData, setFormData] = useState({
    name: property?.name || "",
    address: property?.address || "",
    type: property?.type || "",
    totalUnits: property?.totalUnits?.toString() || "",
    floorCount: property?.floorCount?.toString() || "",
    description: property?.description || "",
    images: initialImages as string[],
    landlordName: property?.landlordName || "",
    landlordPhone: property?.landlordPhone || "",
    landlordEmail: property?.landlordEmail || "",
    status: property?.status || "active",
  });
  const [imagePreviews, setImagePreviews] = useState<string[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { data: session } = useSession();

  const MAX_IMAGES = 10;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remaining = MAX_IMAGES - formData.images.length;
    if (remaining <= 0) {
      toast({ title: "Error", description: `Maximum ${MAX_IMAGES} images allowed`, variant: "destructive" });
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remaining);

    for (const file of filesToProcess) {
      if (file.size > 10 * 1024 * 1024) {
        toast({ title: "Error", description: "Each image must be under 10MB", variant: "destructive" });
        continue;
      }
    }

    setUploading(true);
    const readers = filesToProcess.map((file) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readers)
      .then((results) => {
        const validResults = results.filter(Boolean) as string[];
        if (validResults.length === 0) {
          setUploading(false);
          return;
        }
        const newImages = [...formData.images, ...validResults].slice(0, MAX_IMAGES);
        setFormData({ ...formData, images: newImages });
        setImagePreviews(newImages);
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      })
      .catch(() => {
        toast({ title: "Error", description: "Failed to read images" });
        setUploading(false);
      });
  };

  const removeImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
    setImagePreviews(newImages);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        totalUnits: Number(formData.totalUnits),
        floorCount: Number(formData.floorCount),
        description: formData.description || null,
        imageUrl: formData.images[0] || null,
        images: formData.images,
        landlordName: formData.landlordName || session?.user?.name || "",
        landlordPhone: formData.landlordPhone || "+254 700 000 000",
        landlordEmail: formData.landlordEmail || session?.user?.email || "",
        status: formData.status,
      };

      const url = property ? `/api/properties/${property.id}` : "/api/properties";
      const method = property ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast({ title: "Success", description: property ? "Property updated" : "Property listed successfully" });
        onSuccess();
      } else {
        const err = await res.json();
        toast({ title: "Error", description: err.error || "Failed" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to save property" });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Property Name *</Label>
          <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
        </div>
        <div>
          <Label htmlFor="type">Type *</Label>
          <Input id="type" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} placeholder="Apartment, Hostel, Villa" required />
        </div>
      </div>
      <div>
        <Label htmlFor="address">Address *</Label>
        <Input id="address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="totalUnits">Total Units *</Label>
          <Input id="totalUnits" type="number" value={formData.totalUnits} onChange={(e) => setFormData({ ...formData, totalUnits: e.target.value })} required />
        </div>
        <div>
          <Label htmlFor="floorCount">Floor Count *</Label>
          <Input id="floorCount" type="number" value={formData.floorCount} onChange={(e) => setFormData({ ...formData, floorCount: e.target.value })} required />
        </div>
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the property..." />
      </div>
      <div>
        <Label>Property Image</Label>
        <div className="mt-1">
            {imagePreviews.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-blue-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <Upload className="mx-auto h-8 w-8 text-blue-400 mb-2" />
                <p className="text-sm text-muted-foreground">
                  {uploading ? "Uploading..." : "Click to upload images"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB each (max 10)</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {imagePreviews.map((src, idx) => (
                  <div key={idx} className="relative h-24 rounded-lg overflow-hidden border">
                    <img src={src} alt={`preview-${idx}`} className="w-full h-full object-cover" />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-1 right-1 h-6 w-6"
                      onClick={() => removeImage(idx)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
                {imagePreviews.length < 10 && (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="h-24 rounded-lg border-2 border-dashed border-blue-300 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                  >
                    <div className="text-center">
                      <Upload className="mx-auto h-5 w-5 text-blue-400 mb-1" />
                      <p className="text-xs text-muted-foreground">Add more</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="status">Status</Label>
        <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val })}>
          <SelectTrigger className={getStatusColor(formData.status)}>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" /> Active (Available)
              </span>
            </SelectItem>
            <SelectItem value="occupied">
              <span className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-600" /> Occupied (Rented)
              </span>
            </SelectItem>
            <SelectItem value="inactive">
              <span className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-gray-600" /> Inactive
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="border-t pt-4">
        <p className="text-sm font-medium mb-3">Landlord Contact Info</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="landlordName">Your Name</Label>
            <Input id="landlordName" value={formData.landlordName} onChange={(e) => setFormData({ ...formData, landlordName: e.target.value })} placeholder="Emmanuel Admin" />
          </div>
          <div>
            <Label htmlFor="landlordPhone">Phone Number</Label>
            <Input id="landlordPhone" value={formData.landlordPhone} onChange={(e) => setFormData({ ...formData, landlordPhone: e.target.value })} placeholder="+254 700 000 000" />
          </div>
        </div>
        <div className="mt-3">
          <Label htmlFor="landlordEmail">Email</Label>
          <Input id="landlordEmail" type="email" value={formData.landlordEmail} onChange={(e) => setFormData({ ...formData, landlordEmail: e.target.value })} placeholder="you@example.com" />
        </div>
      </div>
      <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white">
        {property ? "Update Property" : "List Property"}
      </Button>
    </form>
  );
}
