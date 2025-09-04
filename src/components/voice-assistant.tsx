"use client";

import * as React from 'react';
import { useForm, useFormState } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Bot, User, Send, Loader2, Mic, MicOff, Volume2, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import {
  handleVoiceAssistant,
  handleTextToSpeech,
} from '@/app/actions';

const chatSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty.'),
});

type Message = {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  audioUrl?: string;
};

const voices = [
    { value: 'Algenib', label: 'Kore (Default)' },
    { value: 'Achernar', label: 'Nidhi' },
    { value: 'Canopus', label: 'Dheeraj' },
    { value: 'Eltanin', label: 'Nikunj' },
    { value: 'Rasalas', label: 'Rasalas' },
    { value: 'Polaris', label: 'Polaris' },
    { value: 'Hadar', label: 'Hadar' },
    { value: 'Deneb', label: 'Deneb' },
];

export default function VoiceAssistant() {
  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      content: 'Welcome to NPCL Voice Assist! How can I help you today?',
    },
  ]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isListening, setIsListening] = React.useState(false);
  const [selectedVoice, setSelectedVoice] = React.useState(voices[0].value);
  const [currentAudio, setCurrentAudio] = React.useState<HTMLAudioElement | null>(null);

  const { toast } = useToast();
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const recognitionRef = React.useRef<any>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);


  const chatForm = useForm<z.infer<typeof chatSchema>>({
    resolver: zodResolver(chatSchema),
    defaultValues: { message: '' },
  });

  const { isDirty } = useFormState({ control: chatForm.control });

  React.useEffect(() => {
    const viewPort = scrollAreaRef.current?.children[1] as HTMLDivElement;
    if (viewPort) {
      viewPort.scrollTo({ top: viewPort.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);
  
  React.useEffect(() => {
    if (currentAudio) {
      currentAudio.play();
    }
  }, [currentAudio]);

  const stopCurrentAudio = () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      setCurrentAudio(null);
    }
    if(audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
    }
    speechSynthesis.cancel();
  };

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
        processCommand(transcript, 'voice');
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error !== 'no-speech') {
            toast({ variant: 'destructive', title: 'Voice Error', description: `An error occurred: ${event.error}` });
        }
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
     // Cleanup function
    return () => {
      stopCurrentAudio();
    };
  }, [toast]);
  

  const speak = async (text: string, voice: string) => {
    stopCurrentAudio();
    const result = await handleTextToSpeech({ text, voice });
    if (result.success && result.data) {
      const audio = new Audio(result.data.audio);
      audioRef.current = audio;
      
      const latestMessageId = messages.length > 0 ? messages[messages.length-1].id : 0;

      audio.onended = () => {
        setCurrentAudio(null);
      };

      setMessages(prev =>
        prev.map(msg =>
          msg.id === latestMessageId && msg.role === 'assistant'
            ? { ...msg, audioUrl: result.data.audio }
            : msg
        )
      );

      setCurrentAudio(audio);


    } else {
      toast({ variant: 'destructive', title: 'TTS Error', description: result.error });
    }
  };

  const addMessage = (role: 'user' | 'assistant', content: string) => {
    setMessages((prev) => [...prev, { id: (prev.length > 0 ? prev[prev.length -1].id : 0) + 1, role, content }]);
  };

  const processCommand = async (command: string, type: 'text' | 'voice') => {
    setIsSubmitting(true);
    addMessage('user', type === 'voice' ? `🎤: "${command}"` : command);

    const result = await handleVoiceAssistant({ command });
    if (result.success && result.data) {
        addMessage('assistant', result.data.responseText);
        await speak(result.data.responseText, selectedVoice);
    } else {
      const errorMsg = result.error || 'Sorry, I was unable to process your request.';
      toast({ variant: 'destructive', title: 'Error', description: errorMsg });
      addMessage('assistant', errorMsg);
      await speak(errorMsg, selectedVoice);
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
      stopCurrentAudio();
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const onChatSubmit = async (values: z.infer<typeof chatSchema>) => {
    stopCurrentAudio();
    await processCommand(values.message, 'text');
    chatForm.reset();
  };

  const playAudio = (audioUrl: string) => {
    stopCurrentAudio();
    const audio = new Audio(audioUrl);
    setCurrentAudio(audio);
    audio.play();
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl rounded-xl h-[calc(100vh-14rem)] grid grid-rows-[auto_1fr_auto]">
      <CardHeader className="flex flex-row items-center justify-between border-b flex-wrap gap-4">
          <CardTitle className="text-xl">NPCL Assistant</CardTitle>
        <div className="flex items-center gap-4">
          <div className="w-48">
            <Select value={selectedVoice} onValueChange={setSelectedVoice}>
              <SelectTrigger>
                <SelectValue placeholder="Select a voice" />
              </SelectTrigger>
              <SelectContent>
                {voices.map(voice => (
                    <SelectItem key={voice.value} value={voice.value}>{voice.label}</SelectItem>
                ))}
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
                  className={cn('max-w-[80%] md:max-w-md rounded-xl px-4 py-3 text-sm relative group', {
                    'bg-primary text-primary-foreground': message.role === 'user',
                    'bg-muted': message.role === 'assistant',
                  })}
                >
                  {message.content}
                   {message.role === 'assistant' && message.audioUrl && (
                     <Button size="icon" variant="ghost" className="absolute -bottom-4 right-0 opacity-20 group-hover:opacity-100 transition-opacity" onClick={() => playAudio(message.audioUrl!)}>
                       <Volume2 className="h-4 w-4" />
                     </Button>
                   )}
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
        <Form {...chatForm}>
            <form onSubmit={chatForm.handleSubmit(onChatSubmit)} className="flex items-center w-full gap-2">
                 <FormField control={chatForm.control} name="message" render={({ field }) => (
                    <FormItem className="flex-grow">
                        <FormControl>
                            <Input placeholder="Type your message or use the microphone..." {...field} disabled={isSubmitting || isListening} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                <Button type="submit" size="icon" disabled={isSubmitting || isListening || !isDirty}>
                    <Send />
                    <span className="sr-only">Send</span>
                </Button>
                <Button onClick={toggleListening} type="button" variant={isListening ? "destructive" : "outline"} size="icon" disabled={isSubmitting}>
                    {isListening ? <MicOff /> : <Mic />}
                    <span className="sr-only">{isListening ? 'Stop listening' : 'Start listening'}</span>
                </Button>
            </form>
        </Form>
      </CardFooter>
    </Card>
  );
}
