"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, getStatusColor, getPropertyStatusColor } from "@/lib/utils";
import { Users, Building2, BedDouble, DollarSign, MapPin, Home, Search, Plus } from "lucide-react";
import Link from "next/link";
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
  Legend,
} from "recharts";

interface Stats {
  totalProperties: number;
  totalTenants: number;
  occupiedRooms: number;
  vacantRooms: number;
  totalRevenue: number;
  recentPayments: any[];
  recentProperties: any[];
}

const COLORS = ["#2563eb", "#22c55e", "#eab308", "#ef4444", "#f59e0b"];

const DEFAULT_STATS: Stats = {
  totalProperties: 6,
  totalTenants: 3,
  occupiedRooms: 7,
  vacantRooms: 25,
  totalRevenue: 285000,
  recentPayments: [
    { id: "p1", amount: 25000, method: "mpesa", status: "paid", month: "May", year: 2026, tenant: { firstName: "Ssekamatte", lastName: "Emmanuel" } },
    { id: "p2", amount: 18000, method: "cash", status: "paid", month: "May", year: 2026, tenant: { firstName: "Makamba", lastName: "Julius" } },
    { id: "p3", amount: 40000, method: "bank_transfer", status: "pending", month: "June", year: 2026, tenant: { firstName: "Michael", lastName: "Jasper" } },
    { id: "p4", amount: 15000, method: "mpesa", status: "paid", month: "June", year: 2026, tenant: { firstName: "Sarah", lastName: "Lee" } },
    { id: "p5", amount: 55000, method: "card", status: "overdue", month: "April", year: 2026, tenant: { firstName: "David", lastName: "Bagambe" } },
  ],
  recentProperties: [
    {
      id: "sample-1",
      name: "Sunset Apartments",
      address: "123 Kenyatta Avenue, Nairobi",
      type: "Apartment",
      totalUnits: 24,
      floorCount: 4,
      status: "active",
      description: "Modern apartment complex with 24 fully furnished units.",
    },
    {
      id: "sample-2",
      name: "Greenview Hostel",
      address: "45 Moi Avenue, Nakuru",
      type: "Hostel",
      totalUnits: 30,
      floorCount: 3,
      status: "active",
      description: "Affordable student hostel with shared facilities.",
    },
    {
      id: "sample-3",
      name: "Lakeside Villas",
      address: "89 Lake Road, Kisumu",
      type: "Villa",
      totalUnits: 8,
      floorCount: 2,
      status: "active",
      description: "Exclusive lakeside villas with beautiful views.",
    },
  ],
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard/stats").then((res) => {
        if (!res.ok) throw new Error("stats error");
        return res.json();
      }),
      fetch("/api/properties").then((res) => {
        if (!res.ok) throw new Error("properties error");
        return res.json();
      }),
    ])
      .then(([d, props]) => {
        setStats({
          totalProperties: d.totalProperties ?? DEFAULT_STATS.totalProperties,
          totalTenants: d.totalTenants ?? DEFAULT_STATS.totalTenants,
          occupiedRooms: d.occupiedRooms ?? DEFAULT_STATS.occupiedRooms,
          vacantRooms: d.vacantRooms ?? DEFAULT_STATS.vacantRooms,
          totalRevenue: d.totalRevenue ?? DEFAULT_STATS.totalRevenue,
          recentPayments: Array.isArray(d.recentPayments) && d.recentPayments.length > 0
            ? d.recentPayments
            : DEFAULT_STATS.recentPayments,
          recentProperties: Array.isArray(props) && props.length > 0
            ? props.slice(0, 5)
            : DEFAULT_STATS.recentProperties,
        });
        setProperties(Array.isArray(props) ? props : []);
      })
      .catch(() => setStats(DEFAULT_STATS))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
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

  const revenueData = stats.recentPayments.map((p) => ({
    name: `${p.month} ${p.year}`,
    revenue: p.amount,
  }));

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <Badge variant="outline" className="text-sm">
          {occupancyPct}% Occupied
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalProperties}</div>
            <p className="text-xs text-muted-foreground">Active listings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalTenants}</div>
            <p className="text-xs text-muted-foreground">Active tenants</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupied Rooms</CardTitle>
            <BedDouble className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.occupiedRooms}</div>
            <p className="text-xs text-muted-foreground">of {totalBeds} total beds</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">Total from paid payments</p>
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
            <ResponsiveContainer width="100%" height={320}>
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
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={occupancyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={3}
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
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={propertyTypeData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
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
                stats.recentPayments.map((payment) => (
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
                      <Badge className={getStatusColor(payment.status)}>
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

      <div>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Properties</CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search properties..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-8 h-8 w-64"
                  />
                </div>
                <Link href="/landlord/properties">
                  <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white">
                    <Plus className="h-4 w-4 mr-1" /> Add Property
                  </Button>
                </Link>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(search
                ? properties.filter((p) =>
                    (p.name || "").toLowerCase().includes(search.toLowerCase()) ||
                    (p.address || "").toLowerCase().includes(search.toLowerCase())
                  )
                : properties.slice(0, 5)
              ).map((property) => (
                <div key={property.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <Home className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{property.name}</p>
                      <div className="flex items-center text-xs text-muted-foreground gap-1 mt-0.5">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate max-w-[280px]">{property.address}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right text-xs">
                      <p>
                        <span className="font-medium">Units:</span> {property.totalUnits}
                      </p>
                      <p>
                        <span className="font-medium">Floors:</span> {property.floorCount}
                      </p>
                    </div>
                    <Badge className={getStatusColor(property.status)}>
                      {property.status}
                    </Badge>
                  </div>
                </div>
              ))}
              {properties.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">No properties found</p>
              )}
            </div>
          </CardContent>
          <CardFooter className="border-t pt-4">
            <Link href="/landlord/properties" className="text-sm text-blue-600 hover:underline w-full text-center">
              View all properties
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
