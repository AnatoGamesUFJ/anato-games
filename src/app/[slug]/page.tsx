import { redirect } from "next/navigation";

// A escolha entre desafio diário e treino fica na tela inicial; esta rota
// antiga (/memoria, /forca...) só existe para links salvos não darem 404.
export default function GamePage() {
  redirect("/#jogos");
}
