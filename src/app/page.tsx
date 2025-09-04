import ComplaintStatusCheck from '@/components/complaint-status-check';
import MainLayout from '@/components/main-layout';
import PowerOutageQuery from '@/components/power-outage-query';
import RegisterComplaint from '@/components/register-complaint';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import VoiceAssistant from '@/components/voice-assistant';

export default function Home() {
  return (
    <MainLayout>
      <div className="flex justify-center w-full">
        <Tabs defaultValue="voice-assistant" className="w-full max-w-4xl">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-4 h-auto">
            <TabsTrigger value="voice-assistant">Voice Assistant</TabsTrigger>
            <TabsTrigger value="power-outage">Power Outage</TabsTrigger>
            <TabsTrigger value="register-complaint">New Complaint</TabsTrigger>
            <TabsTrigger value="complaint-status">Check Status</TabsTrigger>
          </TabsList>
          <TabsContent value="voice-assistant">
            <div className="mt-4">
              <VoiceAssistant />
            </div>
          </TabsContent>
          <TabsContent value="power-outage">
             <div className="mt-4">
              <PowerOutageQuery />
            </div>
          </TabsContent>
          <TabsContent value="register-complaint">
             <div className="mt-4">
              <RegisterComplaint />
            </div>
          </TabsContent>
          <TabsContent value="complaint-status">
             <div className="mt-4">
              <ComplaintStatusCheck />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
