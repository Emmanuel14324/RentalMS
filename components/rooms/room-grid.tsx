"use client";

import { Bed, Room } from "@/types";
import { Badge } from "@/components/ui/badge";
import { getStatusColor } from "@/lib/utils";
import { Users } from "lucide-react";

interface RoomGridProps {
  rooms: Room[];
}

export function RoomGrid({ rooms }: RoomGridProps) {
  if (rooms.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No rooms found
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => {
        const beds = room.beds || [];
        const occupiedBeds = beds.filter((bed) => bed.status === "occupied").length;
        const vacantBeds = beds.filter((bed) => bed.status === "vacant").length;

        return (
          <div
            key={room.id}
            className="border rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-lg">Room {room.roomNumber}</h3>
              <Badge className={getStatusColor(room.status)}>{room.status}</Badge>
            </div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>Floor: {room.floor}</p>
              <p>Type: {room.type}</p>
              <p>Monthly Rent: ${room.monthlyRent}</p>
            </div>
            <div className="mt-3 pt-3 border-t">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Bed Status</span>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span className="text-sm">
                    {occupiedBeds} / {room.capacity} occupied
                  </span>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-1">
                {(room.beds || []).map((bed: Bed) => (
                  <div
                    key={bed.id}
                    className={`text-xs text-center p-1 rounded ${
                      bed.status === "occupied"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {bed.bedNumber}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}