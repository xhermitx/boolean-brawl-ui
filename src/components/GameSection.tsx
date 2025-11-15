import { Card } from "@/components/ui/card";
import { Code2, Brain, Zap, Grid3x3, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";

const games = [
  {
    title: "Connect Four",
    description: "Strategic column placement to align four pieces. Classic game, competitive algorithms.",
    icon: Grid3x3,
    difficulty: "Beginner",
    color: "text-primary",
  },
  {
    title: "Rock-Paper-Scissors",
    description: "Pattern recognition tournament. Predict opponent moves based on history.",
    icon: Swords,
    difficulty: "Beginner",
    color: "text-secondary",
  },
  {
    title: "Snake Battle",
    description: "Control your snake, collect food, avoid collisions. Last snake standing wins.",
    icon: Zap,
    difficulty: "Intermediate",
    color: "text-primary",
  },
  {
    title: "Dots and Boxes",
    description: "Complete boxes by drawing lines. Maximize territory through strategic moves.",
    icon: Grid3x3,
    difficulty: "Intermediate",
    color: "text-secondary",
  },
  {
    title: "Number Warfare",
    description: "Resource management combat. Attack, defend, or accumulate points strategically.",
    icon: Brain,
    difficulty: "Advanced",
    color: "text-primary",
  },
];

export const GamesSection = () => {
  return (
    <section id="games" className="py-20 relative">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl md:text-5xl font-bold">
            Choose Your
            <span className="bg-gradient-primary bg-clip-text text-transparent"> Battlefield</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Five unique games, each requiring different algorithmic strategies and coding skills
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game, index) => {
            const Icon = game.icon;
            return (
              <Card
                key={index}
                className="bg-gradient-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-neon group cursor-pointer p-6"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className={`p-3 rounded-lg bg-card border border-border ${game.color} group-hover:shadow-neon transition-all duration-300`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground border border-border">
                      {game.difficulty}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold mb-2">{game.title}</h3>
                    <p className="text-muted-foreground">{game.description}</p>
                  </div>

                  <Button variant="ghost" className="w-full group-hover:bg-primary/10 transition-colors">
                    <Code2 className="w-4 h-4" />
                    View Game
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
