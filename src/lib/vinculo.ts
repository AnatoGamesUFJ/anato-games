// src/lib/vinculo.ts
//
// Vínculo da pessoa com a anatomia, informado por ela mesma logo após o
// primeiro login (ver components/auth/VinculoGate.tsx). O domínio do e-mail
// só serve para SUGERIR uma opção; nada é gravado sem a pessoa confirmar.
//
// Código puro (sem banco): usado no cliente e no servidor.

export const VINCULOS = ["discente", "docente", "outro", "publico_geral"] as const;
export type Vinculo = (typeof VINCULOS)[number];

export const OPCOES_VINCULO: { valor: Vinculo; rotulo: string; ajuda: string }[] = [
  { valor: "discente", rotulo: "Estudante", ajuda: "Estou cursando graduação ou pós-graduação" },
  { valor: "docente", rotulo: "Professor(a)", ajuda: "Dou aulas" },
  {
    valor: "outro",
    rotulo: "Profissional da saúde / outro vínculo",
    ajuda: "Técnico, monitor, profissional formado...",
  },
  {
    valor: "publico_geral",
    rotulo: "Público geral",
    ajuda: "Não tenho vínculo com a área, só curiosidade",
  },
];

// Lista fechada de propósito: texto livre deixaria os dados da pesquisa
// inconsistentes ("Medicina", "medicina", "MED"...). Para incluir um curso,
// acrescente aqui (o valor gravado no banco é o próprio texto).
export const CURSOS = [
  "Medicina",
  "Enfermagem",
  "Biomedicina",
  "Fisioterapia",
  "Educação Física",
  "Ciências Biológicas",
  "Psicologia",
  "Medicina Veterinária",
  "Odontologia",
  "Farmácia",
  "Nutrição",
  "Outro curso",
] as const;

export const PERIODO_MAXIMO = 12;

export const DOMINIO_DOCENTE = "@ufj.edu.br";
export const DOMINIO_DISCENTE = "@discente.ufj.edu.br";

export function isVinculo(valor: unknown): valor is Vinculo {
  return typeof valor === "string" && (VINCULOS as readonly string[]).includes(valor);
}

/** Opção pré-selecionada no formulário, a partir do domínio do e-mail. */
export function sugerirVinculo(email: string | null | undefined): Vinculo {
  const e = (email ?? "").trim().toLowerCase();
  if (e.endsWith(DOMINIO_DISCENTE)) return "discente";
  if (e.endsWith(DOMINIO_DOCENTE)) return "docente";
  return "publico_geral";
}

export interface Cadastro {
  vinculo: Vinculo;
  /** Só para estudantes; opcional */
  curso: string | null;
  /** Só para estudantes; opcional (1 a PERIODO_MAXIMO) */
  periodo: number | null;
}

/**
 * Valida o que veio do formulário. Curso e período só valem para estudantes
 * (para os demais vínculos são descartados) e são opcionais.
 */
export function validarCadastro(entrada: unknown): Cadastro | null {
  if (!entrada || typeof entrada !== "object") return null;
  const { vinculo, curso, periodo } = entrada as Record<string, unknown>;
  if (!isVinculo(vinculo)) return null;
  if (vinculo !== "discente") return { vinculo, curso: null, periodo: null };

  if (curso !== null && curso !== undefined && curso !== "") {
    if (typeof curso !== "string" || !(CURSOS as readonly string[]).includes(curso)) return null;
  }
  if (periodo !== null && periodo !== undefined && periodo !== "") {
    if (
      typeof periodo !== "number" ||
      !Number.isInteger(periodo) ||
      periodo < 1 ||
      periodo > PERIODO_MAXIMO
    )
      return null;
  }
  return {
    vinculo,
    curso: typeof curso === "string" && curso ? curso : null,
    periodo: typeof periodo === "number" ? periodo : null,
  };
}
