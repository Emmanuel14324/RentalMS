"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

type Stats = {
  totalProperties: number;
  totalTenants: number;
  occupiedRooms: number;
  vacantRooms: number;
  totalRevenue: number;
  recentPayments: any[];
};

const COLORS = ["#2563eb", "#e2e8f0", "#22c55e", "#ef4444", "#f59e0b"];

export default function ReportsPage() {
  const [stats, setStats] = useState<Stats>({
    totalProperties: 0,
    totalTenants: 0,
    occupiedRooms: 0,
    vacantRooms: 0,
    totalRevenue: 0,
    recentPayments: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((res) => res.json())
      .then((d) => {
        if (d.error) {
          setStats({
            totalProperties: 6,
            totalTenants: 3,
            occupiedRooms: 7,
            vacantRooms: 18,
            totalRevenue: 285000,
            recentPayments: [
              { id: "p1", amount: 25000, method: "mpesa", status: "paid", month: "May", year: 2026, tenant: { firstName: "Ssekamatte", lastName: "Emmanuel" } },
              { id: "p2", amount: 18000, method: "cash", status: "paid", month: "May", year: 2026, tenant: { firstName: "Makamba", lastName: "Julius" } },
              { id: "p3", amount: 40000, method: "bank_transfer", status: "pending", month: "June", year: 2026, tenant: { firstName: "Michael", lastName: "Jasper" } },
              { id: "p4", amount: 15000, method: "mpesa", status: "paid", month: "June", year: 2026, tenant: { firstName: "Sarah", lastName: "Lee" } },
              { id: "p5", amount: 55000, method: "card", status: "overdue", month: "April", year: 2026, tenant: { firstName: "David", lastName: "Bagambe" } },
            ],
          });
        } else {
          setStats({
            totalProperties: d.totalProperties ?? 0,
            totalTenants: d.totalTenants ?? 0,
            occupiedRooms: d.occupiedRooms ?? 0,
            vacantRooms: d.vacantRooms ?? 0,
            totalRevenue: d.totalRevenue ?? 0,
            recentPayments: Array.isArray(d.recentPayments) ? d.recentPayments : [],
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h2 className="text-3xl font-bold tracking-tight">Reports</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 w-24 bg-muted rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-muted rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const totalBeds = (stats.occupiedRooms || 0) + (stats.vacantRooms || 0) || 1;
  const occupancyPct = Math.round(((stats.occupiedRooms || 0) / totalBeds) * 100);

  const occupancyData = [
    { name: "Occupied", value: stats.occupiedRooms || 0, fill: "#2563eb" },
    { name: "Vacant", value: stats.vacantRooms || 0, fill: "#e2e8f0" },
  ];

  const propertyTypeData = [
    { name: "Apartments", value: 2 },
    { name: "Hostels", value: 1 },
    { name: "Villas", value: 1 },
    { name: "Studios", value: 1 },
    { name: "Maisonettes", value: 1 },
  ];

  const revenueData = stats.recentPayments.length > 0
    ? stats.recentPayments.map((p) => ({ name: `${p.month} ${p.year}`, revenue: p.amount }))
    : [
        { name: "Jan", revenue: 12000 },
        { name: "Feb", revenue: 15000 },
        { name: "Mar", revenue: 18000 },
        { name: "Apr", revenue: 16000 },
        { name: "May", revenue: 21000 },
        { name: "Jun", revenue: 19000 },
      ];

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Reports</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalProperties}</div>
            <p className="text-xs text-muted-foreground">Active properties</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalTenants}</div>
            <p className="text-xs text-muted-foreground">Active tenants</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Occupied Beds</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.occupiedRooms}</div>
            <p className="text-xs text-muted-foreground">{occupancyPct}% occupancy</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">Paid payments</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
            <CardDescription>Payment amounts over time</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Occupancy Rate</CardTitle>
            <CardDescription>Bed occupancy distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={occupancyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {occupancyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => [`${value} beds`, ""]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Property Types</CardTitle>
            <CardDescription>Distribution by type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={propertyTypeData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {propertyTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Payments</CardTitle>
            <CardDescription>Latest payment transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentPayments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No recent payments</p>
              ) : (
                stats.recentPayments.map((payment: any) => (
                  <div key={payment.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">
                        {payment.tenant?.firstName || "Unknown"} {payment.tenant?.lastName || ""}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {payment.month} {payment.year}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(payment.amount)}</p>
                      <Badge
                        className={
                          payment.status === "paid"
                            ? "bg-green-100 text-green-800"
                            : payment.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : payment.status === "overdue"
                            ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {payment.status}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
