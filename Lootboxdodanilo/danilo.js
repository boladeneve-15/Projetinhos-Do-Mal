let contador = 1;

// 1. Ordem linear das raridades (índice 0 até 4)
const raridades = [
    "super raro.webp",          // Nível 0
    "Epic_Chaos_Drop.webp",      // Nível 1
    "Mythic_Chaos_Drop.webp",    // Nível 2
    "Legendary_Chaos_Drop.webp", // Nível 3
    "Ultra_Chaos_Drop.webp"      // Nível 4
];

// O item começa no nível 0 (Super Raro)
let nivelAtual = 0;

// Mapeamento das bolinhas para evitar repetição de código
const bolinhas = {
    1: bolinhapreta4,
    2: bolinhapreta3,
    3: bolinhapreta2,
    4: bolinhapreta1
};

function star() {
    // 2. Chance de UPGRADE (ex: 35% de chance de subir de nível)
    // Se o random for menor que 0.35 E ainda não estiver no nível máximo (Ultra)
    if (Math.random() < 0.35 && nivelAtual < raridades.length - 1) {
        nivelAtual++; // Sobe para o próximo nível
        console.log("Upgrade! Subiu de nível.");
    } else {
        console.log("Não subiu de nível, mas manteve o atual.");
    }

    // 3. Atualiza a imagem com base no nível atual
    document.getElementById('imagem-dinamica').src = raridades[nivelAtual];

    // 4. Lógica visual das bolinhas
    if (bolinhas[contador]) {
        bolinhas[contador].className = "bolinhaspretas";
    }

    // 5. Avança o contador (de 1 a 4) e reseta de forma circular
    contador = contador >= 4 ? 1 : contador + 1;

    console.log(`Raridade atual: ${raridades[nivelAtual]}`);
}