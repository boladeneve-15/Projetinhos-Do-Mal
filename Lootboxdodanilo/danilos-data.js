// =========================================================================
// LOOTBOX DO DANILO — DADOS DAS RARIDADES E DOS 21 DANILOS
// Edite nomes, frases, raridades ou poderes aqui (ou use o Editor dentro do jogo!)
// =========================================================================

const RARIDADES = [
  {
    id: 0,
    chave: "raro",
    nome: "Raro",
    imagem: "raro.webp",
    cor: "#22c55e",
    corClara: "#86efac",
    corEscura: "#052e16",
    bg1: "#0b3b1e",
    bg2: "#03140a",
    moedasDuplicada: 15,
    pixelado: false,
    secreta: false,
    peso: 1
  },
  {
    id: 1,
    chave: "super-raro",
    nome: "Super Raro",
    imagem: "super raro.webp",
    cor: "#3b82f6",
    corClara: "#93c5fd",
    corEscura: "#172554",
    bg1: "#0d2b6b",
    bg2: "#050d24",
    moedasDuplicada: 30,
    pixelado: false,
    secreta: false,
    peso: 2
  },
  {
    id: 2,
    chave: "epico",
    nome: "Épico",
    imagem: "Epic_Chaos_Drop.webp",
    cor: "#a855f7",
    corClara: "#d8b4fe",
    corEscura: "#3b0764",
    bg1: "#3b1066",
    bg2: "#130424",
    moedasDuplicada: 60,
    pixelado: true,
    secreta: false,
    peso: 3
  },
  {
    id: 3,
    chave: "mitico",
    nome: "Mítico",
    imagem: "Mythic_Chaos_Drop.webp",
    cor: "#ef4444",
    corClara: "#fca5a5",
    corEscura: "#450a0a",
    bg1: "#5c0f16",
    bg2: "#1c0306",
    moedasDuplicada: 120,
    pixelado: true,
    secreta: false,
    peso: 4
  },
  {
    id: 4,
    chave: "lendario",
    nome: "Lendário",
    imagem: "Legendary_Chaos_Drop.webp",
    cor: "#facc15",
    corClara: "#fef08a",
    corEscura: "#422006",
    bg1: "#5e4304",
    bg2: "#1f1502",
    moedasDuplicada: 250,
    pixelado: true,
    secreta: false,
    peso: 5
  },
  {
    id: 5,
    chave: "ultra",
    nome: "Ultra Caos",
    imagem: "Ultra_Chaos_Drop.webp",
    cor: "#06b6d4",
    corClara: "#f0abfc",
    corEscura: "#083344",
    bg1: "#0e3b5c",
    bg2: "#260738",
    moedasDuplicada: 500,
    pixelado: true,
    secreta: false,
    arcoIris: true,
    peso: 6
  },
  {
    id: 6,
    chave: "demoniaco",
    nome: "Demoníaco",
    imagem: "Demonic_Drop.webp",
    cor: "#f97316",
    corClara: "#fde047",
    corEscura: "#450a0a",
    bg1: "#520707",
    bg2: "#140202",
    moedasDuplicada: 750,
    pixelado: false,
    secreta: true,
    peso: 7
  },
  {
    id: 7,
    chave: "omega",
    nome: "Nova Ômega",
    imagem: "Nova_Drop.webp",
    cor: "#e879f9",
    corClara: "#7dd3fc",
    corEscura: "#2e1065",
    bg1: "#2d0b59",
    bg2: "#05071f",
    moedasDuplicada: 1000,
    pixelado: false,
    secreta: true,
    arcoIris: true,
    peso: 8
  }
];

const DANILOS_PADRAO = [
  // ---- RARO (0) ----
  {
    id: "danilo-01",
    nome: "Danilo Vagabundo",
    raridade: 0,
    imagem: "IMG-20260610-WA0065.jpg",
    frase: "“Hoje não vai ter aula, podem jogar truco lá no fundo.”",
    poder: 120,
    classe: "Folgado"
  },
  {
    id: "danilo-02",
    nome: "Danilo da Chamada",
    raridade: 0,
    imagem: "IMG-20260610-WA0066.jpg",
    frase: "Apareceu só pra dar falta em quem chegou 1 minuto atrasado.",
    poder: 155,
    classe: "Fiscal"
  },
  {
    id: "danilo-03",
    nome: "Danilo Sem Café",
    raridade: 0,
    imagem: "IMG-20260610-WA0067.jpg",
    frase: "Não fale com ele antes das 9h da manhã. Perigo iminente.",
    poder: 180,
    classe: "Sonolento"
  },
  {
    id: "danilo-04",
    nome: "Danilo CLT",
    raridade: 0,
    imagem: "IMG-20260611-WA0000.jpg",
    frase: "Bateu o ponto na segunda já sonhando com a sexta às 18h.",
    poder: 210,
    classe: "Trabalhador"
  },

  // ---- SUPER RARO (1) ----
  {
    id: "danilo-05",
    nome: "Danilo do Slide Infinito",
    raridade: 1,
    imagem: "IMG-20260611-WA0001.jpg",
    frase: "Slide 4 de 148: “Anotem que isso aqui vai cair na prova.”",
    poder: 310,
    classe: "Palestrante"
  },
  {
    id: "danilo-06",
    nome: "Danilo do C#",
    raridade: 1,
    imagem: "IMG-20260611-WA0002.jpg",
    frase: "O lendário mestre do ponto e vírgula esquecido na linha 42.",
    poder: 360,
    classe: "Dev C#"
  },
  {
    id: "danilo-07",
    nome: "Danilo Estagiário",
    raridade: 1,
    imagem: "IMG-20260611-WA0003.jpg",
    frase: "“Na minha máquina estava compilando certinho, eu juro!”",
    poder: 390,
    classe: "Suporte"
  },
  {
    id: "danilo-08",
    nome: "Danilo Modo Soneca",
    raridade: 1,
    imagem: "IMG-20260611-WA0004.jpg",
    frase: "Piscou por 0.3s e já está sonhando com as férias de julho.",
    poder: 420,
    classe: "Tanque"
  },

  // ---- ÉPICO (2) ----
  {
    id: "danilo-09",
    nome: "Danilo Prova Surpresa",
    raridade: 2,
    imagem: "IMG-20260611-WA0005.jpg",
    frase: "“Guardem tudo. Só caneta azul ou preta em cima da mesa.”",
    poder: 540,
    classe: "Algoz"
  },
  {
    id: "danilo-10",
    nome: "Danilo de Cria",
    raridade: 2,
    imagem: "IMG-20260611-WA0006.jpg",
    frase: "Chegou no laboratório com estilo máximo e zero paciência pra bug.",
    poder: 590,
    classe: "Estiloso"
  },
  {
    id: "danilo-11",
    nome: "Danilo Full-Stack",
    raridade: 2,
    imagem: "IMG-20260611-WA0007.jpg",
    frase: "Faz front, back, banco de dados e corrige prova no intervalo.",
    poder: 635,
    classe: "Mago Dev"
  },
  {
    id: "danilo-12",
    nome: "Danilo Sigma",
    raridade: 2,
    imagem: "IMG-20260611-WA0008.jpg",
    frase: "Ignorou 17 pedidos de ponto extra sem mover um músculo.",
    poder: 680,
    classe: "Imparável"
  },

  // ---- MÍTICO (3) ----
  {
    id: "danilo-13",
    nome: "Danilo Reprovador",
    raridade: 3,
    imagem: "IMG-20260611-WA0009.jpg",
    frase: "Com apenas um olhar, sua média caiu de 6,0 para 5,9.",
    poder: 790,
    classe: "Chefe"
  },
  {
    id: "danilo-14",
    nome: "Danilo Modo Turbo",
    raridade: 3,
    imagem: "IMG-20260611-WA0010.jpg",
    frase: "Explicou 3 bimestres inteiros em 12 minutos antes do sinal.",
    poder: 840,
    classe: "Velocista"
  },
  {
    id: "danilo-15",
    nome: "Danilo Git Push --Force",
    raridade: 3,
    imagem: "IMG-20260611-WA0011.jpg",
    frase: "Sobrescreveu a branch main da turma inteira sem remorso.",
    poder: 895,
    classe: "Destruidor"
  },

  // ---- LENDÁRIO (4) ----
  {
    id: "danilo-16",
    nome: "Danilo Lendário",
    raridade: 4,
    imagem: "IMG-20260611-WA0020.jpg",
    frase: "O mito da sala dos professores. Dizem que ele nunca errou um código.",
    poder: 950,
    classe: "Lenda"
  },
  {
    id: "danilo-17",
    nome: "Danilo Supremo da Média",
    raridade: 4,
    imagem: "IMG-20260611-WA0021.jpg",
    frase: "Arredondou 4,2 para 6,0 durante um raro eclipse solar.",
    poder: 999,
    classe: "Benevolente"
  },

  // ---- ULTRA CAOS (5) ----
  {
    id: "danilo-18",
    nome: "Danilo Ultra Instinto",
    raridade: 5,
    imagem: "IMG-20260611-WA0022.jpg",
    frase: "Desvia de qualquer pergunta difícil: “Pesquisa e me traz amanhã.”",
    poder: 1500,
    classe: "Transcendente"
  },
  {
    id: "danilo-19",
    nome: "Danilo Vertical Supremo",
    raridade: 5,
    imagem: "IMG-20260610-WA0062.jpg",
    frase: "Sua aura estica além dos limites da tela do celular.",
    poder: 1850,
    classe: "Colosso"
  },

  // ---- DEMONÍACO (6 — Drop Secreto!) ----
  {
    id: "danilo-20",
    nome: "Danilo Demoníaco",
    raridade: 6,
    imagem: "IMG-20260610-WA0063.jpg",
    frase: "“Trabalho em grupo de 1 pessoa, entrega hoje às 23h59 sem prorrogação.”",
    poder: 6666,
    classe: "Caos Infernal"
  },

  // ---- NOVA ÔMEGA (7 — Drop Secreto Absoluto!) ----
  {
    id: "danilo-21",
    nome: "Danilo Ômega",
    raridade: 7,
    imagem: "IMG-20260610-WA0064.jpg",
    frase: "A forma final absoluta. Criador supremo dos Projetinhos do Mal.",
    poder: 9999,
    classe: "Entidade Ômega"
  }
];

const TIPOS_CAIXA = {
  normal: {
    id: "normal",
    nome: "Chaos Drop Normal",
    subtitulo: "4 toques · Grátis",
    custo: 0,
    nivelInicial: 0,
    chanceUpgrade: 0.42,
    chanceMegaUpgrade: 0.07,
    chanceDemoniaco: 0.12,
    chanceOmega: 0.10
  },
  epica: {
    id: "epica",
    nome: "Drop Épico Turbinado",
    subtitulo: "Começa no Épico",
    custo: 150,
    nivelInicial: 2,
    chanceUpgrade: 0.48,
    chanceMegaUpgrade: 0.10,
    chanceDemoniaco: 0.16,
    chanceOmega: 0.14
  },
  demoniaca: {
    id: "demoniaca",
    nome: "Drop Demoníaco",
    subtitulo: "Garante Mítico+ / Demoníaco",
    custo: 350,
    nivelInicial: 3,
    chanceUpgrade: 0.55,
    chanceMegaUpgrade: 0.12,
    chanceDemoniaco: 0.45,
    chanceOmega: 0.12,
    forcarVisualInicial: 6
  },
  omega: {
    id: "omega",
    nome: "Drop Nova Ômega",
    subtitulo: "Garante Lendário+ / Ômega",
    custo: 600,
    nivelInicial: 4,
    chanceUpgrade: 0.60,
    chanceMegaUpgrade: 0.15,
    chanceDemoniaco: 0.15,
    chanceOmega: 0.45,
    forcarVisualInicial: 7
  }
};
