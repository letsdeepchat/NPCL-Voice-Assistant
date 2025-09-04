"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useState } from "react";
import { handleComplaintStatusCheck } from "@/app/actions";
import { ClipboardCheck } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  complaintNumber: z.string().min(1, "Complaint number is required."),
});

export default function ComplaintStatusCheck() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ status: string } | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      complaintNumber: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await handleComplaintStatusCheck(values);
    if (response.success && response.data) {
      setResult(response.data);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: response.error,
      });
    }
    setLoading(false);
  }

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl rounded-xl">
      <CardHeader className="flex flex-row items-center gap-4">
        <ClipboardCheck className="w-12 h-12 text-primary" />
        <div>
            <CardTitle>Check Complaint Status</CardTitle>
            <CardDescription>
            Enter your complaint number to check its status.
            </CardDescription>
        </div>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="complaintNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Complaint Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your complaint number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-start">
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Check Status
            </Button>
            {result && (
              <div className="mt-4 rounded-lg bg-muted p-4 w-full">
                <p className="font-semibold">Complaint Status:</p>
                <p>{result.status}</p>
              </div>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
