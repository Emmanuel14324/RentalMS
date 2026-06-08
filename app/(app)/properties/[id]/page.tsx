import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RoomGrid } from "@/components/rooms/room-grid";
import { formatDate } from "@/lib/utils";
import { db } from "@/lib/db";
import { Room, Bed } from "@/types";

export default async function PropertyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const property = await db.property.findUnique({
    where: { id: params.id },
    include: {
      rooms: {
        include: {
          beds: true,
        },
      },
    },
  });

  if (!property) {
    return <div>Property not found</div>;
  }

  const totalBeds = property.rooms.reduce((acc, room: any) => acc + (room.beds || []).length, 0);
  const occupiedBeds = property.rooms.reduce(
    (acc, room: any) => acc + (room.beds || []).filter((bed: any) => bed.status === "occupied").length,
    0
  );

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">{property.name}</h2>
        <Badge variant={property.status === "active" ? "default" : "secondary"}>
          {property.status}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Property Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><span className="font-medium">Address:</span> {property.address}</p>
            <p><span className="font-medium">Type:</span> {property.type}</p>
            <p><span className="font-medium">Total Units:</span> {property.totalUnits}</p>
            <p><span className="font-medium">Floors:</span> {property.floorCount}</p>
            <p><span className="font-medium">Created:</span> {formatDate(property.createdAt)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><span className="font-medium">Total Rooms:</span> {property.rooms.length}</p>
            <p><span className="font-medium">Total Beds:</span> {totalBeds}</p>
            <p><span className="font-medium">Occupied Beds:</span> {occupiedBeds}</p>
            <p><span className="font-medium">Vacancy Rate:</span> {totalBeds > 0 ? Math.round((1 - occupiedBeds / totalBeds) * 100) : 0}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{property.description || "No description available"}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Rooms</CardTitle>
        </CardHeader>
        <CardContent>
          <RoomGrid rooms={(property.rooms as any) as Room[]} />
        </CardContent>
      </Card>
    </div>
  );
}