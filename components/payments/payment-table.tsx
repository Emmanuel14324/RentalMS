"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import { Payment } from "@/types";
import Link from "next/link";

interface PaymentTableProps {
  payments: (Payment | (Payment & { tenant: { firstName: string; lastName: string } }))[];
}

export function PaymentTable({ payments }: PaymentTableProps) {
  if (payments.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No payments found
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tenant</TableHead>
          <TableHead>Period</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Method</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {payments.map((payment) => (
          <TableRow key={payment.id}>
             <TableCell>
               <Link href={`/tenants/${payment.tenantId}`} className="font-medium hover:underline">
                 {(payment as any).tenant?.firstName || (payment as any).tenant?.lastName || payment.tenantId}
               </Link>
             </TableCell>
            <TableCell>
              {payment.month} {payment.year}
            </TableCell>
            <TableCell>{formatCurrency(payment.amount)}</TableCell>
            <TableCell className="capitalize">{payment.method.replace("_", " ")}</TableCell>
            <TableCell>
              <Badge className={getStatusColor(payment.status)}>
                {payment.status}
              </Badge>
            </TableCell>
            <TableCell>{formatDate(payment.dueDate)}</TableCell>
            <TableCell className="text-right">
              <Link href={`/payments/${payment.id}`} className="text-sm hover:underline">
                View
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}