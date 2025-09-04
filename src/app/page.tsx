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
          <TabsList className="grid w-full grid-cols-4">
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
            <PowerOutageQuery />
          </TabsContent>
          <TabsContent value="register-complaint">
            <RegisterComplaint />
          </TabsContent>
          <TabsContent value="complaint-status">
            <ComplaintStatusCheck />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
