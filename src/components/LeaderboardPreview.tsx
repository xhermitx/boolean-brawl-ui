import { Card } from "@/components/ui/card";
import { Trophy, Medal, Award, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const topPlayers = [
  { rank: 1, name: "CodeNinja", score: 2847, change: "+12", icon: Trophy, color: "text-yellow-400" },
  { rank: 2, name: "AlgoMaster", score: 2756, change: "+8", icon: Medal, color: "text-gray-300" },
  { rank: 3, name: "ByteBrawler", score: 2689, change: "+15", icon: Award, color: "text-orange-400" },
  { rank: 4, name: "LoopLegend", score: 2634, change: "-3", icon: null, color: "" },
  { rank: 5, name: "RecursiveRex", score: 2598, change: "+21", icon: null, color: "" },
];

export const LeaderboardPreview = () => {
  return (
    <section id="leaderboard" className="py-20 relative">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl md:text-5xl font-bold">
            Top
            <span className="bg-gradient-primary bg-clip-text text-transparent"> Competitors</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Compete against the best programmers worldwide
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Card className="bg-gradient-card border-border p-8">
            <div className="space-y-4">
              {/* Header */}
              <div className="grid grid-cols-12 gap-4 text-sm text-muted-foreground pb-4 border-b border-border">
                <div className="col-span-1">Rank</div>
                <div className="col-span-5">Player</div>
                <div className="col-span-3 text-right">Score</div>
                <div className="col-span-3 text-right">Change</div>
              </div>

              {/* Players */}
              {topPlayers.map((player) => {
                const Icon = player.icon;
                return (
                  <div
                    key={player.rank}
                    className="grid grid-cols-12 gap-4 items-center py-3 hover:bg-muted/30 rounded-lg transition-colors cursor-pointer group"
                  >
                    <div className="col-span-1 flex items-center justify-center">
                      {Icon ? (
                        <Icon className={`w-5 h-5 ${player.color}`} />
                      ) : (
                        <span className="text-muted-foreground font-medium">{player.rank}</span>
                      )}
                    </div>
                    <div className="col-span-5 font-medium group-hover:text-primary transition-colors">
                      {player.name}
                    </div>
                    <div className="col-span-3 text-right font-mono text-primary">
                      {player.score}
                    </div>
                    <div className="col-span-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 text-sm ${
                          player.change.startsWith("+")
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        <TrendingUp className="w-3 h-3" />
                        {player.change}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* View Full Leaderboard */}
            <div className="mt-8 text-center">
              <Button variant="outline" size="lg">
                View Full Leaderboard
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};
