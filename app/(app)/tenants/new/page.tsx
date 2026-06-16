"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { tenantSchema, TenantInput } from "@/lib/validations";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

export default function NewTenantPage() {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<TenantInput>({
    resolver: zodResolver(tenantSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      emergencyContact: "",
      emergencyPhone: "",
      address: "",
      idNumber: "",
      moveInDate: "",
      status: "active",
      notes: "",
    },
  });

  const onSubmit = async (data: TenantInput) => {
    try {
      const response = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        toast({ title: "Success", description: "Tenant created successfully" });
        router.push("/tenants");
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to create tenant" });
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Add New Tenant</h2>
      <Card>
        <CardHeader>
          <CardTitle>Tenant Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  {...form.register("firstName")}
                  className="mt-1 h-9"
                />
                {form.formState.errors.firstName && (
                  <p className="text-sm text-red-500 mt-1">
                    {form.formState.errors.firstName.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  {...form.register("lastName")}
                  className="mt-1 h-9"
                />
                {form.formState.errors.lastName && (
                  <p className="text-sm text-red-500 mt-1">
                    {form.formState.errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...form.register("email")}
                className="mt-1 h-9"
              />
              {form.formState.errors.email && (
                <p className="text-sm text-red-500 mt-1">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                {...form.register("phone")}
                className="mt-1 h-9"
              />
              {form.formState.errors.phone && (
                <p className="text-sm text-red-500 mt-1">
                  {form.formState.errors.phone.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="emergencyContact">Emergency Contact *</Label>
                <Input
                  id="emergencyContact"
                  {...form.register("emergencyContact")}
                  className="mt-1 h-9"
                />
                {form.formState.errors.emergencyContact && (
                  <p className="text-sm text-red-500 mt-1">
                    {form.formState.errors.emergencyContact.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="emergencyPhone">Emergency Phone *</Label>
                <Input
                  id="emergencyPhone"
                  {...form.register("emergencyPhone")}
                  className="mt-1 h-9"
                />
                {form.formState.errors.emergencyPhone && (
                  <p className="text-sm text-red-500 mt-1">
                    {form.formState.errors.emergencyPhone.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                {...form.register("address")}
                className="mt-1 h-9"
              />
              {form.formState.errors.address && (
                <p className="text-sm text-red-500 mt-1">
                  {form.formState.errors.address.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="idNumber">ID Number *</Label>
                <Input
                  id="idNumber"
                  {...form.register("idNumber")}
                  className="mt-1 h-9"
                />
                {form.formState.errors.idNumber && (
                  <p className="text-sm text-red-500 mt-1">
                    {form.formState.errors.idNumber.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="moveInDate">Move-in Date *</Label>
                <Input
                  id="moveInDate"
                  type="date"
                  {...form.register("moveInDate")}
                  className="mt-1 h-9"
                />
                {form.formState.errors.moveInDate && (
                  <p className="text-sm text-red-500 mt-1">
                    {form.formState.errors.moveInDate.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <textarea
                id="notes"
                {...form.register("notes")}
                className="mt-1 flex min-h-[48px] w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                placeholder="Additional notes..."
              />
            </div>

            <Button type="submit" className="w-full h-9">
              Create Tenant
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}