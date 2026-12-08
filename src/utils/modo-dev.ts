// utils/modo-dev.ts
//
// Modo de desenvolvimento dos jogos: com NEXT_PUBLIC_MODO_DEV=true no
// .env.local, os jogos podem mostrar as respostas para facilitar os testes
// (ex.: a Queda mostra o nome da estrutura no cartão).
//
// Nunca vale no build de produção, mesmo que a variável seja configurada por
// engano na Vercel: as respostas do desafio diário não podem vazar.

export const MODO_DEV =
  process.env.NEXT_PUBLIC_MODO_DEV === "true" &&
  process.env.NODE_ENV !== "production";
