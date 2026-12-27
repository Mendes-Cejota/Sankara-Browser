// Gerado por construir.sh a partir de arte/temas.json. Não edite aqui.
const FAMILIAS = @FAMILIAS@;
const TEMAS = @TEMAS@;
// Temas que mudaram de nome entre versões
const MIGRAR = @MIGRAR@;
// Savana é o padrão e também a saída segura para um valor desconhecido
const acharTema = (id) => TEMAS.find((t) => t.id === (MIGRAR[id] ?? id)) ?? TEMAS[0];
// Passa as cores do tema para o CSS da página
function pintar(id) {
  const t = acharTema(id), raiz = document.documentElement.style;
  for (const k of ["janela", "campo", "aba", "pagina", "texto", "texto2", "destaque", "sobre", "arte"])
    raiz.setProperty(`--${k}`, t[k]);
  raiz.colorScheme = t.claro ? "light" : "dark";
  return t;
}
