import { NpclLogo } from '@/components/icons';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-card px-4 shadow-sm md:px-6">
        <NpclLogo className="h-8 w-8" />
        <h1 className="text-xl font-semibold text-foreground">NPCL Voice Assist</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {children}
      </main>
    </div>
  );
}
