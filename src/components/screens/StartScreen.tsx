// components/screens/StartScreen.tsx
//
// Tela inicial: os jogos (com acesso direto ao diário e ao treino) logo no
// topo e, abaixo, o ranking do dia.

"use client";

import React from "react";
import { Header } from "../layout/header/header2";
import Footer2 from "../layout/footer/footer2";
import Leaderboard from "../leaderboard/Leaderboard";
import GameList from "../home/GameList";

const StartScreen: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full flex-col bg-paper font-grotesk text-ink">
      <Header />

      <main className="flex flex-1 flex-col gap-20 pb-20 sm:gap-28">
        <GameList />

        <Leaderboard />
      </main>

      <Footer2 />
    </div>
  );
};

export default StartScreen;
