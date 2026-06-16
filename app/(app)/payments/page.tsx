"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PlusCircle, Search } from "lucide-react";
import { Payment } from "@/types";
import { PaymentTable } from "@/components/payments/payment-table";
import { useToast } from "@/hooks/use-toast";

type PaymentRow = {
  id: string;
  amount: number;
  method: string;
  status: string;
  month: string;
  year: number;
  paidAt?: string;
  dueDate?: string;
  tenant?: { id: string; firstName: string; lastName: string; email?: string };
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [pRes, tRes] = await Promise.all([fetch("/api/payments"), fetch("/api/tenants?limit=100")]);
      const pText = await pRes.text();
      const tText = await tRes.text();
      const pData = pText ? JSON.parse(pText) : [];
      setPayments(Array.isArray(pData) ? pData : pData?.payments || []);
      const tParsed = tText ? JSON.parse(tText) : {};
      setTenants(Array.isArray(tParsed?.tenants) ? tParsed.tenants : []);
    } catch {
      toast({ title: "Error", description: "Failed to fetch payments" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = payments.filter((p) => {
    const q = search.toLowerCase();
    const name = `${p.tenant?.firstName || ""} ${p.tenant?.lastName || ""}`.toLowerCase();
    return name.includes(q) || (p.status || "").toLowerCase().includes(q);
  });

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Payments</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Payment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[75vh] w-full sm:w-[560px] overflow-auto">
            <DialogHeader>
              <DialogTitle>Add New Payment</DialogTitle>
            </DialogHeader>
            <PaymentForm
              tenants={tenants}
              onSuccess={() => { setOpen(false); load(); }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative w-64">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search payments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8"
        />
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="space-y-2">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No payments found</p>
          ) : (
            <PaymentTable payments={filtered as Payment[]} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PaymentForm({ tenants, onSuccess }: { tenants: any[]; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    tenantId: "",
    amount: "",
    method: "cash",
    month: "",
    year: String(new Date().getFullYear()),
    dueDate: "",
    notes: "",
  });
  const { toast } = useToast();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          amount: Number(formData.amount),
          year: Number(formData.year),
        }),
      });
  if (res.ok) {
    toast({ title: "Success", description: "Payment created successfully" });
    onSuccess();
  }
    } catch {
      toast({ title: "Error", description: "Failed to create payment" });
    }
  };

  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <div>
        <Label htmlFor="tenantId">Tenant *</Label>
        <select id="tenantId" value={formData.tenantId} onChange={(e) => setFormData({ ...formData, tenantId: e.target.value })} className="mt-1 flex h-8 w-full rounded-md border border-input bg-background px-2 text-sm" required>
          <option value="">Select Tenant</option>
          {tenants.map((t: any) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
        </select>
      </div>
      <div>
        <Label htmlFor="amount">Amount *</Label>
        <Input id="amount" type="number" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required className="h-8" />
      </div>
      <div>
        <Label htmlFor="method">Method *</Label>
        <select id="method" value={formData.method} onChange={(e) => setFormData({ ...formData, method: e.target.value })} className="mt-1 flex h-8 w-full rounded-md border border-input bg-background px-2 text-sm">
          {["cash","bank_transfer","check","card"].map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="month">Month *</Label>
          <select id="month" value={formData.month} onChange={(e) => setFormData({ ...formData, month: e.target.value })} className="mt-1 flex h-8 w-full rounded-md border border-input bg-background px-2 text-sm" required>
            <option value="">Select Month</option>
            {months.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <Label htmlFor="year">Year *</Label>
          <Input id="year" type="number" value={formData.year} onChange={(e) => setFormData({ ...formData, year: e.target.value })} required className="h-8" />
        </div>
      </div>
      <div>
        <Label htmlFor="dueDate">Due Date *</Label>
        <Input id="dueDate" type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} required className="h-8" />
      </div>
      <div>
        <Label htmlFor="notes">Notes</Label>
        <textarea id="notes" rows={3} value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="mt-1 w-full rounded-md border border-input px-2 py-1 text-sm" />
      </div>
      <Button type="submit" className="w-full py-1">Add Payment</Button>
    </form>
  );
}
