import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PaymentTable } from "@/components/payments/payment-table";
import { formatDate, getStatusColor, formatCurrency } from "@/lib/utils";
import { db } from "@/lib/db";
import { Payment } from "@/types";

export default async function TenantDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const tenant = await db.tenant.findUnique({
    where: { id: params.id },
    include: {
      beds: {
        include: {
          room: {
            include: {
              property: true,
            },
          },
        },
      },
      payments: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!tenant) {
    return <div>Tenant not found</div>;
  }

  const totalPaid = (tenant.payments || [])
    .filter((p: any) => p.status === "paid")
    .reduce((total: number, p: any) => total + p.amount, 0);

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">
          {tenant.firstName} {tenant.lastName}
        </h2>
        <Badge className={getStatusColor(tenant.status)}>
          {tenant.status}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><span className="font-medium">Email:</span> {tenant.email}</p>
            <p><span className="font-medium">Phone:</span> {tenant.phone}</p>
            <p><span className="font-medium">Address:</span> {tenant.address}</p>
            <p><span className="font-medium">ID Number:</span> {tenant.idNumber}</p>
            <p><span className="font-medium">Move-in Date:</span> {formatDate(tenant.moveInDate)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Emergency Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><span className="font-medium">Contact:</span> {tenant.emergencyContact}</p>
            <p><span className="font-medium">Phone:</span> {tenant.emergencyPhone}</p>
            {tenant.notes && (
              <p><span className="font-medium">Notes:</span> {tenant.notes}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Room Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            {tenant.beds.length === 0 ? (
              <p className="text-muted-foreground">No room assigned</p>
            ) : (
              tenant.beds.map((bed) => (
                <div key={bed.id}>
                  <p><span className="font-medium">Room:</span> {bed.room.roomNumber}</p>
                  <p><span className="font-medium">Property:</span> {bed.room.property.name}</p>
                  <p><span className="font-medium">Floor:</span> {bed.room.floor}</p>
                  <p><span className="font-medium">Bed:</span> {bed.bedNumber}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><span className="font-medium">Total Payments:</span> {tenant.payments.length}</p>
            <p><span className="font-medium">Total Paid:</span> {formatCurrency(totalPaid)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          {tenant.payments.length === 0 ? (
            <p className="text-muted-foreground">No payments recorded</p>
          ) : (
            <PaymentTable payments={(tenant.payments || []) as any} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}