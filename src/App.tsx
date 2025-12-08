import React from "react";
import { Toaster } from "./components/ui/toaster";
import { Toaster as Sonner } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/index";
import NotFound from "./pages/NotFound";
import TicTacToePage from "./pages/games/TicTacToe";
import SudokuPage from "./pages/games/Sudoku";
import GameLobbyPage from "./pages/games/Lobby";
import TicTacToeRoomPage from "./pages/games/TicTacToeRoom";
import SudokuRoomPage from "./pages/games/SudokuRoom";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          {/* Game Lobby */}
          <Route path="/lobby" element={<GameLobbyPage />} />
          {/* Single Player Games */}
          <Route path="/games/tictactoe" element={<TicTacToePage />} />
          <Route path="/games/sudoku" element={<SudokuPage />} />
          {/* Multiplayer Rooms */}
          <Route path="/games/tictactoe/room/:roomId" element={<TicTacToeRoomPage />} />
          <Route path="/games/sudoku/room/:roomId" element={<SudokuRoomPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

