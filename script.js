// Guarda os agendamentos temporariamente (somem ao fechar a aba)
// e permite baixar tudo como arquivo que o Excel abre.

const campos = document.querySelectorAll("form input");
const botaoAgendar = document.querySelector("form button");
const form = document.querySelector("form");

// Cria o aviso e o botão de download sem mexer no HTML
const aviso = document.createElement("p");
aviso.className = "aviso";
const botaoBaixar = document.createElement("button");
botaoBaixar.type = "button";
botaoBaixar.id = "baixar";
form.append(aviso, botaoBaixar);

// Carrega o que já foi gravado nesta sessão
let agendamentos = [];
try {
  agendamentos = JSON.parse(sessionStorage.getItem("agendamentos")) || [];
} catch (e) {
  agendamentos = [];
}
atualizarTela();

botaoAgendar.addEventListener("click", () => {
  const [tutor, pet, email] = Array.from(campos).map(c => c.value.trim());

  if (!tutor || !pet || !email) {
    mostrar("Preencha todos os campos.", true);
    return;
  }

  agendamentos.push({ data: new Date().toLocaleString("pt-BR"), tutor, pet, email });
  try {
    sessionStorage.setItem("agendamentos", JSON.stringify(agendamentos));
  } catch (e) { /* sem armazenamento: continua só na memória */ }

  campos.forEach(c => (c.value = ""));
  mostrar("Agendamento registrado!");
  atualizarTela();
});

botaoBaixar.addEventListener("click", () => {
  const linhas = [["Data/Hora", "Tutor", "Pet", "E-mail"]];
  agendamentos.forEach(a => linhas.push([a.data, a.tutor, a.pet, a.email]));

  // ";" como separador e BOM para o Excel em português abrir com acentos corretos
  const csv = "\uFEFF" + linhas.map(l => l.map(celula).join(";")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "agendamentos.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

function celula(valor) {
  let texto = String(valor);
  // Evita que o Excel execute como fórmula um texto começando com = + - @
  if (/^[=+\-@]/.test(texto)) texto = "'" + texto;
  return '"' + texto.replace(/"/g, '""') + '"';
}

function mostrar(mensagem, erro = false) {
  aviso.textContent = mensagem;
  aviso.classList.toggle("erro", erro);
}

function atualizarTela() {
  const n = agendamentos.length;
  botaoBaixar.style.display = n ? "inline-block" : "none";
  botaoBaixar.textContent = "Baixar planilha (" + n + ")";
}
