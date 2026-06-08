import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import { db } from "@/lib/db";
import { Bed } from "@/types";

export default async function RoomDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const room = await db.room.findUnique({
    where: { id: params.id },
    include: {
      property: true,
      beds: {
        include: {
          tenant: true,
        },
      },
    },
  });

  if (!room) {
    return <div>Room not found</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">
          Room {room.roomNumber}
        </h2>
        <Badge className={getStatusColor(room.status)}>{room.status}</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Room Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><span className="font-medium">Property:</span> {room.property.name}</p>
            <p><span className="font-medium">Floor:</span> {room.floor}</p>
            <p><span className="font-medium">Type:</span> {room.type}</p>
            <p><span className="font-medium">Capacity:</span> {room.capacity}</p>
            <p><span className="font-medium">Monthly Rent:</span> {formatCurrency(room.monthlyRent)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bed Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              {(room.beds || []).map((bed: any) => (
                <div
                  key={bed.id}
                  className="flex items-center justify-between p-2 border rounded"
                >
                  <span>Bed {bed.bedNumber}</span>
                  <Badge
                    className={
                      bed.status === "occupied"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }
                  >
                    {bed.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}