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
import { formatDate, getStatusColor } from "@/lib/utils";
import { Tenant } from "@/types";
import Link from "next/link";

interface TenantTableProps {
  tenants: Tenant[];
}

export function TenantTable({ tenants }: TenantTableProps) {
  if (tenants.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No tenants found
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>Move-in Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tenants.map((tenant) => (
          <TableRow key={tenant.id}>
            <TableCell>
              <Link href={`/tenants/${tenant.id}`} className="font-medium hover:underline">
                {tenant.firstName} {tenant.lastName}
              </Link>
            </TableCell>
            <TableCell>
              <div className="text-sm">
                <p>{tenant.email}</p>
                <p className="text-muted-foreground">{tenant.phone}</p>
              </div>
            </TableCell>
            <TableCell>{formatDate(tenant.moveInDate)}</TableCell>
            <TableCell>
              <Badge className={getStatusColor(tenant.status)}>
                {tenant.status}
              </Badge>
            </TableCell>
            <TableCell>
              <Link href={`/tenants/${tenant.id}`} className="text-sm hover:underline">
                View
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}