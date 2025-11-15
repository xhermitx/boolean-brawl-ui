import { Card } from "@/components/ui/card";
import { Code2, Cpu, Trophy, Coins } from "lucide-react";

const steps = [
  {
    icon: Code2,
    title: "Write Your Algorithm",
    description: "Create bot logic in our web-based code editor. Use any strategy you can imagine.",
    step: "01",
  },
  {
    icon: Coins,
    title: "Purchase Tokens",
    description: "Buy battle tokens to host matches. Fair pricing, competitive gameplay.",
    step: "02",
  },
  {
    icon: Cpu,
    title: "Deploy & Battle",
    description: "Watch your bot fight in real-time visualizations. Learn from each match.",
    step: "03",
  },
  {
    icon: Trophy,
    title: "Climb the Ranks",
    description: "Earn points, improve your ELO, and dominate the global leaderboards.",
    step: "04",
  },
];

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20 relative">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl md:text-5xl font-bold">
            How It
            <span className="bg-gradient-primary bg-clip-text text-transparent"> Works</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            From code to combat in four simple steps
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={index} className="relative">
                {/* Connection Line (hidden on last item) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-16 left-[60%] w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent"></div>
                )}

                <Card className="bg-gradient-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-neon p-6 h-full relative z-10">
                  <div className="space-y-4">
                    {/* Step Number */}
                    <div className="text-6xl font-bold text-primary/20">{step.step}</div>

                    {/* Icon */}
                    <div className="p-3 rounded-lg bg-card border border-primary/30 w-fit shadow-neon">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>

                    {/* Content */}
                    <div>
                      <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                      <p className="text-muted-foreground text-sm">{step.description}</p>
                    </div>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
