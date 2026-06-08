import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function PaymentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const payment = await db.payment.findUnique({
    where: { id: params.id },
    include: {
      tenant: true,
    },
  });

  if (!payment) {
    return <div>Payment not found</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Payment Details</h2>
        <Badge className={getStatusColor(payment.status)}>{payment.status}</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tenant Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><span className="font-medium">Name:</span> {payment.tenant.firstName} {payment.tenant.lastName}</p>
            <p><span className="font-medium">Email:</span> {payment.tenant.email}</p>
            <p><span className="font-medium">Phone:</span> {payment.tenant.phone}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><span className="font-medium">Amount:</span> {formatCurrency(payment.amount)}</p>
            <p><span className="font-medium">Method:</span> {payment.method.replace("_", " ")}</p>
            <p><span className="font-medium">Period:</span> {payment.month} {payment.year}</p>
            <p><span className="font-medium">Due Date:</span> {formatDate(payment.dueDate)}</p>
            {payment.paidAt && (
              <p><span className="font-medium">Paid Date:</span> {formatDate(payment.paidAt)}</p>
            )}
            {payment.referenceNumber && (
              <p><span className="font-medium">Reference:</span> {payment.referenceNumber}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}