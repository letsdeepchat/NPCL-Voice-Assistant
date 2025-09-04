"use client";

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Bot, User, Send, Loader2, Zap, FileText, Search, Mic, MicOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import {
  handlePowerOutageQuery,
  handleRegisterComplaint,
  handleComplaintStatusCheck,
  handleVoiceAssistant,
} from '@/app/actions';

// Schemas for form validation
const outageSchema = z.object({
  accountNumber: z.string().min(1, 'Account number is required.'),
  address: z.string().min(1, 'Address is required.'),
});

const complaintSchema = z.object({
  accountNumber: z.string().min(1, 'Account number is required.'),
  issueDescription: z.string().min(10, 'Please describe the issue in more detail.'),
});

const statusSchema = z.object({
  complaintNumber: z.string().min(1, 'Complaint number is required.'),
});

type Message = {
  id: number;
  role: 'user' | 'assistant';
  content: React.ReactNode;
};

export default function VoiceAssistant() {
  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      content: 'Welcome to NPCL Voice Assist! Please select a task below or use the microphone to get started.',
    },
  ]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const [isListening, setIsListening] = React.useState(false);
  const recognitionRef = React.useRef<any>(null); // SpeechRecognition instance

  const outageForm = useForm<z.infer<typeof outageSchema>>({
    resolver: zodResolver(outageSchema),
    defaultValues: { accountNumber: '', address: '' },
  });

  const complaintForm = useForm<z.infer<typeof complaintSchema>>({
    resolver: zodResolver(complaintSchema),
    defaultValues: { accountNumber: '', issueDescription: '' },
  });

  const statusForm = useForm<z.infer<typeof statusSchema>>({
    resolver: zodResolver(statusSchema),
    defaultValues: { complaintNumber: '' },
  });
  
  React.useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);
  
  React.useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleVoiceCommand(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        toast({ variant: 'destructive', title: 'Voice Error', description: `An error occurred: ${event.error}` });
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [toast]);
  
  const speak = (text: string) => {
    speechSynthesis.cancel(); // Stop any currently playing speech
    const utterance = new SpeechSynthesisUtterance(text);
    speechSynthesis.speak(utterance);
  };

  const addMessage = (role: 'user' | 'assistant', content: React.ReactNode, shouldSpeak = false) => {
    setMessages((prev) => [...prev, { id: prev.length + 1, role, content }]);
    if (shouldSpeak && typeof content === 'string') {
        speak(content);
    }
  };

  const handleVoiceCommand = async (command: string) => {
    setIsSubmitting(true);
    addMessage('user', `🎤: "${command}"`);

    const result = await handleVoiceAssistant({ command });
    if (result.success && result.data) {
        addMessage('assistant', result.data.responseText, true);
    } else {
      const errorMsg = result.error || 'Sorry, I was unable to process your voice command.';
      toast({ variant: 'destructive', title: 'Error', description: errorMsg });
      addMessage('assistant', errorMsg, true);
    }
    setIsSubmitting(false);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast({ variant: 'destructive', title: 'Unsupported', description: "Your browser doesn't support voice recognition." });
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      speechSynthesis.cancel(); // Interrupt assistant speech
      recognitionRef.current.start();
      setIsListening(true);
    }
  };


  const onOutageSubmit = async (values: z.infer<typeof outageSchema>) => {
    setIsSubmitting(true);
    addMessage('user', `Checking outage for Account: ${values.accountNumber}, Address: ${values.address}`);

    const result = await handlePowerOutageQuery(values);
    if (result.success && result.data) {
      addMessage('assistant', result.data.outageStatus, true);
    } else {
      const errorMsg = result.error || 'Sorry, I was unable to process your request.';
      toast({ variant: 'destructive', title: 'Error', description: errorMsg });
      addMessage('assistant', errorMsg, true);
    }
    setIsSubmitting(false);
    outageForm.reset();
  };

  const onComplaintSubmit = async (values: z.infer<typeof complaintSchema>) => {
    setIsSubmitting(true);
    addMessage('user', `Registering complaint for Account: ${values.accountNumber}. Issue: ${values.issueDescription}`);
    
    const result = await handleRegisterComplaint(values);
    if (result.success && result.data) {
      addMessage('assistant', result.data.confirmationMessage, true);
    } else {
      const errorMsg = result.error || 'Sorry, I was unable to register your complaint.';
      toast({ variant: 'destructive', title: 'Error', description: errorMsg });
      addMessage('assistant', errorMsg, true);
    }
    setIsSubmitting(false);
    complaintForm.reset();
  };

  const onStatusSubmit = async (values: z.infer<typeof statusSchema>) => {
    setIsSubmitting(true);
    addMessage('user', `Checking status for Complaint: ${values.complaintNumber}`);

    const result = await handleComplaintStatusCheck(values);
    if (result.success && result.data) {
      const response = `Status for complaint #${values.complaintNumber}: ${result.data.status}`;
      addMessage('assistant', response, true);
    } else {
      const errorMsg = result.error || 'Sorry, I could not find the status for that complaint.';
      toast({ variant: 'destructive', title: 'Error', description: errorMsg });
      addMessage('assistant', errorMsg, true);
    }
    setIsSubmitting(false);
    statusForm.reset();
  };
  
  const getIconForTab = (value: string) => {
    switch (value) {
      case 'outage': return <Zap className="mr-2 h-4 w-4" />;
      case 'complaint': return <FileText className="mr-2 h-4 w-4" />;
      case 'status': return <Search className="mr-2 h-4 w-4" />;
      default: return null;
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-2xl rounded-xl h-[calc(100vh-10rem)] grid grid-rows-[auto_1fr_auto]">
      <CardHeader className="flex flex-row items-center justify-between border-b">
        <div>
          <CardTitle className="text-xl">NPCL Assistant</CardTitle>
          <CardDescription>Your personal power management helper.</CardDescription>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={toggleListening} variant={isListening ? "destructive" : "outline"} size="icon" disabled={isSubmitting}>
            {isListening ? <MicOff /> : <Mic />}
            <span className="sr-only">{isListening ? 'Stop listening' : 'Start listening'}</span>
          </Button>
          <div className="w-48">
            <Select defaultValue="kore" disabled>
              <SelectTrigger>
                <SelectValue placeholder="Select a voice" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kore">Kore (Default)</SelectItem>
                <SelectItem value="nidhi">Nidhi</SelectItem>
                <SelectItem value="dheeraj">Dheeraj</SelectItem>
                <SelectItem value="nikunj">Nikunj</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0 overflow-hidden">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="p-6 space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn('flex items-start gap-3', {
                  'justify-end': message.role === 'user',
                })}
              >
                {message.role === 'assistant' && (
                  <Avatar className="w-8 h-8 border">
                     <AvatarFallback className="bg-primary text-primary-foreground"><Bot size={16} /></AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn('max-w-md rounded-xl px-4 py-3 text-sm', {
                    'bg-primary text-primary-foreground': message.role === 'user',
                    'bg-muted': message.role === 'assistant',
                  })}
                >
                  {message.content}
                </div>
                 {message.role === 'user' && (
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback><User size={16}/></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
             {isSubmitting && (
               <div className="flex items-start gap-3">
                 <Avatar className="w-8 h-8 border">
                    <AvatarFallback className="bg-primary text-primary-foreground"><Bot size={16} /></AvatarFallback>
                 </Avatar>
                 <div className="max-w-md rounded-xl px-4 py-3 text-sm bg-muted flex items-center">
                   <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                   Thinking...
                 </div>
               </div>
             )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="p-4 border-t">
        <Tabs defaultValue="outage" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
             {['outage', 'complaint', 'status'].map(tab => (
              <TabsTrigger key={tab} value={tab} disabled={isSubmitting}>
                {getIconForTab(tab)}
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="outage" className="mt-4">
            <Form {...outageForm}>
              <form onSubmit={outageForm.handleSubmit(onOutageSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={outageForm.control} name="accountNumber" render={({ field }) => (
                        <FormItem><FormLabel>Account Number</FormLabel><FormControl><Input placeholder="e.g., 100234567" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={outageForm.control} name="address" render={({ field }) => (
                        <FormItem><FormLabel>Address</FormLabel><FormControl><Input placeholder="e.g., Sector 62, Noida" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Check Outage
                </Button>
              </form>
            </Form>
          </TabsContent>
          <TabsContent value="complaint" className="mt-4">
            <Form {...complaintForm}>
              <form onSubmit={complaintForm.handleSubmit(onComplaintSubmit)} className="space-y-4">
                 <FormField control={complaintForm.control} name="accountNumber" render={({ field }) => (
                    <FormItem><FormLabel>Account Number</FormLabel><FormControl><Input placeholder="e.g., 100234567" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={complaintForm.control} name="issueDescription" render={({ field }) => (
                    <FormItem><FormLabel>Issue Description</FormLabel><FormControl><Textarea placeholder="Describe the power issue you are facing..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Register Complaint
                </Button>
              </form>
            </Form>
          </TabsContent>
          <TabsContent value="status" className="mt-4">
            <Form {...statusForm}>
              <form onSubmit={statusForm.handleSubmit(onStatusSubmit)} className="space-y-4">
                <FormField control={statusForm.control} name="complaintNumber" render={({ field }) => (
                    <FormItem><FormLabel>Complaint Number</FormLabel><FormControl><Input placeholder="e.g., 000543210" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Check Status
                </Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
      </CardFooter>
    </Card>
  );
}
