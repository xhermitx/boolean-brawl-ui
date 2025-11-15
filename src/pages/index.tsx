import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { GamesSection } from "@/components/GameSection";
import { HowItWorks } from "@/components/HowItWorks";
import { LeaderboardPreview } from "@/components/LeaderboardPreview";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <Hero />
      <GamesSection />
      <HowItWorks />
      <LeaderboardPreview />
      <Footer />
    </div>
  );
};

export default Index;
