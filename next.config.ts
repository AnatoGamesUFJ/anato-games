import type { NextConfig } from "next";

// Região do projeto no PostHog ("us" ou "eu"), ver src/instrumentation-client.ts
const posthogRegiao = process.env.NEXT_PUBLIC_POSTHOG_REGIAO === "eu" ? "eu" : "us";

const nextConfig: NextConfig = {
    allowedDevOrigins: ["192.168.1.110"],
    images: {
        remotePatterns: [
            {
                // Fotos de perfil do Google (usadas pelo NextAuth)
                protocol: "https",
                hostname: "lh3.googleusercontent.com",
            },
            {
                protocol: "https",
                hostname: "*.public.blob.vercel-storage.com",
            },
        ],
    },
    // PostHog pelo próprio domínio (/ingest): bloqueadores de anúncio barram
    // menos e o navegador não fala direto com um terceiro.
    async rewrites() {
        return [
            {
                source: "/ingest/static/:path*",
                destination: `https://${posthogRegiao}-assets.i.posthog.com/static/:path*`,
            },
            {
                source: "/ingest/:path*",
                destination: `https://${posthogRegiao}.i.posthog.com/:path*`,
            },
        ];
    },
    // Necessário para as chamadas da API do PostHog com barra no fim
    skipTrailingSlashRedirect: true,
};

export default nextConfig;
