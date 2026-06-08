"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Home, MapPin, Users, BedDouble, DollarSign, ArrowLeft, Lock, Phone } from "lucide-react";
import { useSession } from "next-auth/react";

type PropertyDetail = {
  id: string;
  name: string;
  address: string;
  type: string;
  totalUnits: number;
  floorCount: number;
  description: string | null;
  status: string;
  rooms: any[];
};

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";

  useEffect(() => {
    fetch(`/api/properties/${id}`)
      .then((res) => res.json())
      .then((data) => setProperty(data))
      .catch(() => setProperty(null))
      .finally(() => setLoading(false));
  }, [id]);

  const getPropertyImage = (type?: string) => {
    const normalized = (type || "").toLowerCase();
    if (normalized.includes("apartment")) return "/images/Room.jpg";
    if (normalized.includes("villa")) return "/images/Room1.jpg";
    if (normalized.includes("hostel")) return "/images/Room2.jpg";
    if (normalized.includes("studio")) return "/images/Room3.jpg";
    return "/images/Room4.jpg";
  };

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <Card>
          <CardContent className="pt-6">
            <div className="h-64 bg-muted rounded animate-pulse" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <p className="text-muted-foreground">Property not found</p>
        <Link href="/">
          <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <Link href="/">
        <Button variant="ghost" className="mb-4"><ArrowLeft className="mr-2 h-4 w-4" />Back to listings</Button>
      </Link>

      <div className="h-64 bg-muted rounded-lg overflow-hidden mb-6">
        <img
          src={property ? getPropertyImage(property.type) : "/images/Room4.jpg"}
          alt={property?.name || "Property"}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = "/images/Room4.jpg";
          }}
        />
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-blue-900">{property.name}</h1>
          <div className="flex items-center text-muted-foreground gap-1 mt-1">
            <MapPin className="h-4 w-4" />
            {property.address}
          </div>
        </div>
        <Badge className="bg-green-100 text-green-800">Available</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Property Type</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{property.type}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Units</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{property.totalUnits}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Floors</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{property.floorCount}</p>
          </CardContent>
        </Card>
      </div>

      {property.description && (
        <Card>
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{property.description}</p>
          </CardContent>
        </Card>
      )}

      {isAuthenticated ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Rooms Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {(property.rooms || []).map((room: any) => (
                  <div key={room.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Room {room.roomNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        Floor {room.floor} | {room.type} | Capacity: {room.capacity}
                      </p>
                      <p className="text-sm font-medium text-blue-600">
                        KSh {Number(room.monthlyRent).toLocaleString()}/mo
                      </p>
                    </div>
                    <Badge className={room.status === "vacant" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                      {room.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Landlord Contact
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-medium">Emmanuel Admin</p>
              <p className="text-sm text-muted-foreground">emmanuel@rentalms.com</p>
              <p className="text-sm text-muted-foreground">+254 700 000 000</p>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Lock className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-blue-900 mb-1">Login required</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Register or login to view full room details, monthly rent, bed status, and landlord contact information.
                </p>
                <div className="flex gap-3">
                  <Button
                    className="bg-blue-500 hover:bg-blue-600 text-white"
                    onClick={() => router.push("/register")}
                  >
                    Register Now
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/login")}
                  >
                    Login
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
