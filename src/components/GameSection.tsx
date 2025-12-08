import { Card } from "@/components/ui/card";
import { Code2, Grid3x3, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const games = [
  {
    title: "Tic-Tac-Toe",
    description: "Classic 3x3 battle. Write an AI to outsmart your opponent and claim victory!",
    icon: Grid3x3,
    difficulty: "Beginner",
    color: "text-primary",
    href: "/games/tictactoe",
    available: true,
  },
  {
    title: "Sudoku Solver",
    description: "Algorithmic puzzle challenge. Code a solver to crack any 9x9 Sudoku puzzle.",
    icon: Hash,
    difficulty: "Intermediate",
    color: "text-secondary",
    href: "/games/sudoku",
    available: true,
  },
  {
    title: "Connect Four",
    description: "Strategic column placement to align four pieces. Coming soon!",
    icon: Grid3x3,
    difficulty: "Beginner",
    color: "text-primary",
    href: "#",
    available: false,
  },
  {
    title: "Snake Battle",
    description: "Control your snake, collect food, avoid collisions. Coming soon!",
    icon: Code2,
    difficulty: "Intermediate",
    color: "text-secondary",
    href: "#",
    available: false,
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
            Two games ready to play, more coming soon!
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {games.map((game, index) => {
            const Icon = game.icon;
            return (
              <Card
                key={index}
                className={`bg-gradient-card border-border transition-all duration-300 group p-6 ${game.available
                    ? "hover:border-primary/50 hover:shadow-neon cursor-pointer"
                    : "opacity-60 cursor-not-allowed"
                  }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className={`p-3 rounded-lg bg-card border border-border ${game.color} group-hover:shadow-neon transition-all duration-300`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full border ${game.available
                        ? "bg-muted text-muted-foreground border-border"
                        : "bg-muted/50 text-muted-foreground/50 border-border/50"
                      }`}>
                      {game.available ? game.difficulty : "Coming Soon"}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold mb-2">{game.title}</h3>
                    <p className="text-muted-foreground">{game.description}</p>
                  </div>

                  {game.available ? (
                    <Button
                      variant="ghost"
                      className="w-full group-hover:bg-primary/10 transition-colors"
                      asChild
                    >
                      <Link to={game.href}>
                        <Code2 className="w-4 h-4" />
                        Play Now
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      className="w-full"
                      disabled
                    >
                      <Code2 className="w-4 h-4" />
                      Coming Soon
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
