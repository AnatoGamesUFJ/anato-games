// @vitest-environment jsdom
//
// Botão de tema (BotaoTema + AnimatedThemeToggler + next-themes): troca a
// classe `.dark` do <html>, grava a escolha e fala português.

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { BotaoTema } from "./BotaoTema";

const html = document.documentElement;

/** Simula as preferências do sistema operacional. */
function sistema({ escuro = false, reduzirMovimento = false } = {}) {
  window.matchMedia = vi.fn((query: string) => ({
    matches:
      (query.includes("prefers-color-scheme: dark") && escuro) ||
      (query.includes("prefers-reduced-motion: reduce") && reduzirMovimento),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

function montar() {
  return render(
    <ThemeProvider>
      <BotaoTema />
    </ThemeProvider>,
  );
}

const botao = () => screen.getByRole("button");

beforeEach(() => {
  localStorage.clear();
  html.className = "";
  html.removeAttribute("style");
  sistema();
});

afterEach(() => {
  cleanup();
  // startViewTransition não existe no jsdom; alguns testes o simulam
  delete (document as Partial<Document>).startViewTransition;
});

describe("BotaoTema", () => {
  it("no sistema claro oferece o tema escuro, em português", () => {
    montar();
    expect(html.classList.contains("dark")).toBe(false);
    expect(botao()).toHaveProperty("title", "Ativar tema escuro");
    expect(botao().textContent).toBe("Ativar tema escuro");
  });

  it("segue o sistema escuro até a pessoa escolher", () => {
    sistema({ escuro: true });
    montar();
    expect(html.classList.contains("dark")).toBe(true);
    expect(botao()).toHaveProperty("title", "Ativar tema claro");
    expect(localStorage.getItem("tema")).toBeNull();
  });

  it("alterna claro → escuro → claro e grava a escolha", () => {
    montar();

    fireEvent.click(botao());
    expect(html.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("tema")).toBe("dark");
    expect(botao()).toHaveProperty("title", "Ativar tema claro");

    fireEvent.click(botao());
    expect(html.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("tema")).toBe("light");
    expect(botao()).toHaveProperty("title", "Ativar tema escuro");
  });

  it("recupera a escolha gravada ao recarregar", () => {
    localStorage.setItem("tema", "dark");
    montar();
    expect(html.classList.contains("dark")).toBe(true);
  });

  it("usa a animação (View Transitions) quando disponível", async () => {
    const transicao = vi.fn((troca: () => void) => {
      troca();
      return {
        ready: Promise.resolve(),
        finished: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        skipTransition: vi.fn(),
      };
    });
    document.startViewTransition =
      transicao as unknown as Document["startViewTransition"];
    html.animate = vi.fn() as unknown as typeof html.animate;

    montar();
    await act(async () => {
      fireEvent.click(botao());
    });

    expect(transicao).toHaveBeenCalledOnce();
    expect(html.classList.contains("dark")).toBe(true);
    // recorte circular aplicado sobre o novo tema
    expect(html.animate).toHaveBeenCalledWith(
      expect.objectContaining({ clipPath: expect.any(Array) }),
      expect.objectContaining({
        pseudoElement: "::view-transition-new(root)",
      }),
    );
    // limpou o estado da transição ao terminar
    expect(html.dataset.magicuiThemeVt).toBeUndefined();
  });

  it("com 'reduzir movimento' troca direto, sem animação", () => {
    sistema({ reduzirMovimento: true });
    const transicao = vi.fn();
    document.startViewTransition =
      transicao as unknown as Document["startViewTransition"];

    montar();
    fireEvent.click(botao());

    expect(transicao).not.toHaveBeenCalled();
    expect(html.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("tema")).toBe("dark");
  });
});
