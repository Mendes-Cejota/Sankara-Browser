// Aplica o tema salvo ao abrir e troca em todas as janelas quando a escolha muda.
function paraMotor(t) {
  const c = {
    // Barra, abas e botões
    frame: t.janela, frame_inactive: t.janela, tab_background_text: t.texto2,
    toolbar: t.janela, toolbar_text: t.texto, icons: t.texto, icons_attention: t.destaque,
    tab_selected: t.aba, tab_text: t.texto, tab_line: "transparent", tab_loading: t.destaque,
    tab_background_separator: "transparent",
    toolbar_top_separator: "transparent", toolbar_bottom_separator: "transparent",
    toolbar_vertical_separator: "transparent",
    button_background_hover: t.campo, button_background_active: t.aba,
    // Campo de endereço
    toolbar_field: t.campo, toolbar_field_text: t.texto, toolbar_field_border: "transparent",
    toolbar_field_focus: t.pagina, toolbar_field_text_focus: t.texto,
    toolbar_field_border_focus: t.destaque,
    toolbar_field_highlight: t.destaque, toolbar_field_highlight_text: t.sobre,
    // Menus, painéis e sugestões
    popup: t.campo, popup_text: t.texto, popup_border: t.aba,
    popup_highlight: t.destaque, popup_highlight_text: t.sobre,
    // Barra lateral
    sidebar: t.janela, sidebar_text: t.texto, sidebar_border: t.campo,
    sidebar_highlight: t.destaque, sidebar_highlight_text: t.sobre,
    // Nova aba; a interface lê a cor do desenho em ntp_text
    ntp_background: t.pagina, ntp_text: t.arte, ntp_card_background: t.campo,
  };
  const modo = t.claro ? "light" : "dark";
  return { colors: c, properties: { color_scheme: modo, content_color_scheme: modo } };
}

function aplicar(id) {
  const tema = acharTema(id);
  localStorage.setItem("tema", tema.id); // leitura imediata pela nova aba, sem piscar
  browser.sankara.tema(tema); // páginas internas
  return browser.theme.update(paraMotor(tema));
}

aplicar(localStorage.getItem("tema"));
browser.storage.local.get("tema").then(({ tema }) => aplicar(tema));
browser.storage.onChanged.addListener((m) => m.tema && aplicar(m.tema.newValue));

// Se o motor puser um tema dele por cima (acontece na estreia do perfil), volta o nosso.
browser.theme.onUpdated.addListener(({ theme }) => {
  if (!theme.colors) aplicar(localStorage.getItem("tema"));
});

// A primeira aba nasce antes de a extensão assumir a "nova aba" e fica sem o foco no
// endereço. Depois que ela é pintada, trocá-la por uma nova aba comum resolve.
let primeira = true;
browser.runtime.onMessage.addListener(async (msg, { tab }) => {
  if (msg !== "pintou" || !primeira) return;
  primeira = false;
  const abas = await browser.tabs.query({ windowId: tab.windowId });
  if (abas.length !== 1) return;
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  await espera(250); // o motor ainda dá um último foco à página logo após a primeira pintura
  await browser.tabs.create({ windowId: tab.windowId });
  await espera(150);
  await browser.tabs.remove(tab.id);
  // Sem rastro em "abas fechadas"
  const [ultima] = await browser.sessions.getRecentlyClosed({ maxResults: 1 });
  if (ultima?.tab?.windowId === tab.windowId)
    await browser.sessions.forgetClosedTab(ultima.tab.windowId, ultima.tab.sessionId);
});
