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
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useState } from "react";
import { handleRegisterComplaint } from "@/app/actions";
import { FilePlus2 } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  accountNumber: z.string().min(1, "Account number is required."),
  issueDescription: z.string().min(1, "Issue description is required."),
  userName: z.string().optional(),
});

export default function RegisterComplaint() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ complaintNumber: string; confirmationMessage: string } | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      accountNumber: "",
      issueDescription: "",
      userName: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await handleRegisterComplaint(values);
    if (response.success && response.data) {
      setResult(response.data);
      form.reset();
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
        <FilePlus2 className="w-12 h-12 text-primary" />
        <div>
            <CardTitle>Register a Complaint</CardTitle>
            <CardDescription>
            Fill out the form below to register a new complaint.
            </CardDescription>
        </div>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="userName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="accountNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your account number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="issueDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Issue Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the power supply issue"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-start">
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Register Complaint
            </Button>
            {result && (
              <div className="mt-4 rounded-lg bg-muted p-4 w-full">
                <p className="font-semibold">Complaint Registered:</p>
                <p>{result.confirmationMessage}</p>
                <p>Your complaint number is: <strong>{result.complaintNumber}</strong></p>
              </div>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
