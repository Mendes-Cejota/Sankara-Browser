/* Núcleo do Sankara: nome, logos, janela Sobre, ajuda, cores das páginas internas e
   vídeo flutuante. Roda dentro do navegador e não altera nenhum arquivo do motor.
   Cada parte é isolada: se um motor novo mudar alguma coisa, só aquela parte deixa de agir. */
"use strict";
/* globals ExtensionAPI, Services, ChromeUtils, L10nRegistry, L10nFileSource, Cc, Ci, Cu, fetch */

Cu.importGlobalProperties(["fetch"]);
const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
  Subprocess: "resource://gre/modules/Subprocess.sys.mjs",
  CustomizableUI: "moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs",
  ExtensionParent: "resource://gre/modules/ExtensionParent.sys.mjs",
  PictureInPicture: "resource://gre/modules/PictureInPicture.sys.mjs",
});

// Versão do motor com que extensao/termos/ foi conferida; em outra, valem os textos originais
const MOTOR_CONFERIDO = "153.";
const MODO = "sankara.video.modo"; // perguntar | sempre | nunca
const MODOS = ["perguntar", "sempre", "nunca"];
const GITHUB = "https://github.com/Mendes-Cejota";
const VERSOES = "https://api.github.com/repos/Mendes-Cejota/Sankara-Browser/releases/latest";
const REDES = {
  instagram: { nome: "Instagram", url: "https://www.instagram.com/", icone: "img/instagram.svg" },
  tiktok: { nome: "TikTok", url: "https://www.tiktok.com/", icone: "img/tiktok.svg" },
  x: { nome: "X (Twitter)", url: "https://x.com/", icone: "img/x.svg" },
  reddit: { nome: "Reddit", url: "https://www.reddit.com/", icone: "img/reddit.svg" },
  whatsapp: { nome: "WhatsApp", url: "https://web.whatsapp.com/", icone: "img/whatsapp.svg", largura: 520, zoom: 0.8 },
};

// Roda na página do painel: links para outros sites abrem em uma aba. Os que já pedem janela
// nova (target) seguem o caminho normal do motor, que também é uma aba
// (em texto, porque o motor não guarda o código das funções de uma extensão)
const LINKS_EM_ABA = String.raw`addEventListener("click", ev => {
  if (!ev.isTrusted || ev.defaultPrevented || ev.button || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.metaKey) return;
  let a = ev.composedTarget;
  while (a && !(a.localName === "a" && a.href)) a = a.flattenedTreeParentNode;
  if (!a || !/^https?:/.test(a.href) || !["", "_self", "_top"].includes(a.target)) return;
  const site = u => {
    const uri = Services.io.newURI(u);
    try { return Services.eTLD.getBaseDomain(uri); } catch { return uri.host; }
  };
  if (site(a.href) === site(content.location.href)) return;
  ev.preventDefault();
  sendAsyncMessage("Sankara:Link", a.href);
});`;

const DIA = 24 * 60 * 60;
// Páginas que as extensões que já vêm no Sankara abrem sozinhas na instalação
const BOAS_VINDAS = [
  ["darkreader", /^https:\/\/darkreader\.org\/help/],
  ["downloadhelper", /^https:\/\/([\w-]+\.)?downloadhelper\.net\/welcome/],
];
const HTML = "http://www.w3.org/1999/xhtml";

const MARCA = ["about-logo.svg", "about-logo.png", "about-logo@2x.png", "about-logo-private.png",
  "about-logo-private@2x.png", "about.png", "icon64.png", "icon128.png"];
const MARCA_PEQUENA = ["icon16.png", "icon32.png", "icon48.png"];
// Desenhos de uma cor só
const MONO = [
  "browser/skin/window-firefox.svg",
  "browser/skin/sidebar/firefox.svg",
  "browser/skin/firefox-view.svg",
  "browser/skin/preferences/mozilla-16.svg",
  "devtools/skin/images/aboutdebugging-firefox-logo.svg",
];
// Ilustrações com a raposa
const ILUSTRACOES = [
  ...["br-amo-fox-paint.svg", "br-fxa-fox-mirror.svg", "br-gratitude-fox-rock.svg", "br-import-fox-house.svg",
    "br-set-default-fox-heart.svg", "fox-doodle-backup-restore.svg", "fox-doodle-backup.svg", "fox-doodle-tail.png",
    "fox-doodle-waving-static.png", "fox-doodle-waving.gif", "mr-kit-smart-window.svg",
  ].map(n => "activity-stream/content/data/content/assets/" + n),
  "browser/content/aiwindow/assets/kit.svg",
  ...["box-on-cloud", "checkmark", "devices", "locked-box", "mobile", "profiles"]
    .map(n => `browser/content/asrouter/assets/fox-with-${n}.svg`),
  "browser/content/asrouter/assets/smiling-fox-icon.svg",
  "browser/content/controlcenter/assets/fox-concern.svg",
  "browser/skin/fxa/avatar-fox-circle.svg",
  "browser/skin/fxa/avatar-fox.svg",
  "browser/skin/preferences/fox-ai.svg",
  "browser/skin/sidebar/foxy.svg",
  "global/content/megalist/icons/cpm-fox-illustration.svg",
  "global/skin/illustrations/kit-concerned.svg",
  "global/skin/illustrations/kit-happy.svg",
  "global/skin/illustrations/kit-in-circle.svg",
  ...["firefox-aurora", "firefox-beta", "firefox-nightly", "firefox-release", "fenix", "fenix-nightly"]
    .map(n => `devtools/skin/images/aboutdebugging-${n}.svg`),
  "devtools/skin/images/browsers/firefox.svg",
  "devtools/skin/images/fox-smiling.svg",
  "global/skin/illustrations/no-connection.svg",
  "global/skin/illustrations/security-error.svg",
];

const tentar = (nome, f) => {
  try {
    return f();
  } catch (e) {
    console.error(`Sankara: falha em "${nome}"`, e);
  }
};

this.sankara = class extends ExtensionAPI {
  onStartup() {
    this.fontes = [];
    this.fim = [];
    tentar("nome", () => this.nome());
    tentar("logos", () => this.logos());
    tentar("cores", () => this.pintar(JSON.parse(Services.prefs.getStringPref("sankara.cores", "null"))));

    tentar("botões", () => this.botoes());
    tentar("extensões no painel", () => this.comoAba());
    this.aoTrocar = this.aoTrocar.bind(this);
    this.observar("browser-delayed-startup-finished", w => tentar("janela", () => this.ligar(w)));
    this.observar("chrome-document-loaded", d => tentar("documento", () => this.documento(d)));
    for (const w of Services.wm.getEnumerator("navigator:browser")) tentar("janela", () => this.ligar(w));

    // Depois da abertura, sem atrapalhar; e de novo a cada 6 horas com o navegador aberto
    const rever = () => this.rever().catch(e => console.error("Sankara: revisão", e));
    const { setTimeout, setInterval, clearTimeout, clearInterval } = ChromeUtils.importESModule("resource://gre/modules/Timer.sys.mjs");
    const t1 = setTimeout(rever, 20000), t2 = setInterval(rever, 6 * 60 * 60 * 1000);
    this.fim.push(() => { clearTimeout(t1); clearInterval(t2); });
  }

  // ── Conversa com o lançador ───────────────────────────────────────
  // Devolve o código de saída; os comandos são fixos e nunca passam por um shell
  async lancador(...args) {
    const comando = Services.env.get("SANKARA_LANCADOR");
    if (!comando) return -1;
    const p = await lazy.Subprocess.call({ command: comando, arguments: args, stderr: "ignore" });
    p.stdin.close();
    while (await p.stdout.readString());
    return (await p.wait()).exitCode;
  }

  async rever() {
    // Enquanto houver um aviso nosso sem resposta, não aparece outro
    const caixa = Services.wm.getMostRecentWindow("navigator:browser")?.gNotificationBox;
    if (caixa?.allNotifications.some(n => /^sankara-/.test(n.getAttribute("value")))) return;
    // Sem internet, a pergunta do navegador padrão continua valendo
    const nova = await this.verAtualizacao().catch(e => console.error("Sankara: versão nova", e));
    // Um aviso por vez; quando a pessoa responde sobre o padrão, vem a pergunta das redes
    if (!nova && !(await this.verPadrao())) this.verRedes();
  }

  faixa(id, texto, botoes, dispensar) {
    const w = Services.wm.getMostRecentWindow("navigator:browser");
    if (!w || w.gNotificationBox.getNotificationWithValue(id)) return null;
    return w.gNotificationBox.appendNotification(id, {
      label: texto,
      priority: w.gNotificationBox.PRIORITY_INFO_MEDIUM,
      eventCallback: ev => ev === "dismissed" && dispensar?.(),
    }, botoes);
  }

  // ── Navegador padrão ──────────────────────────────────────────────
  async ePadrao() { return (await this.lancador("--e-padrao")) === 0; }
  async definirPadrao() { return (await this.lancador("--definir-padrao")) === 0; }

  async verPadrao() {
    const agora = Math.floor(Date.now() / 1000);
    if (Services.prefs.getIntPref("sankara.padrao.depois", 0) > agora || !Services.env.get("SANKARA_LANCADOR")) return false;
    if (await this.ePadrao()) return false;
    const adiar = dias => {
      Services.prefs.setIntPref("sankara.padrao.depois", agora + dias * DIA);
      this.verRedes();
    };
    this.faixa("sankara-padrao", "O Sankara ainda não é o seu navegador padrão. Links de outros programas abrem em outro lugar.", [
      { label: "Definir como padrão", callback: () => { this.definirPadrao().then(ok => ok ? this.verRedes() : this.falhou("Não consegui definir o Sankara como padrão. Use as configurações do sistema.")); } },
      { label: "Agora não", callback: () => adiar(30) },
      { label: "Não perguntar mais", callback: () => { Services.prefs.setIntPref("sankara.padrao.depois", 0x7fffffff); this.verRedes(); } },
    ], () => adiar(30));
    return true;
  }

  falhou(texto) { this.faixa("sankara-falha", texto, []); }

  // ── Versão nova do Sankara no GitHub ──────────────────────────────
  // O motor não passa por aqui: ele é atualizado pela Mozilla
  async verAtualizacao(agoraMesmo = false) {
    const agora = Math.floor(Date.now() / 1000);
    if (!agoraMesmo && Services.prefs.getIntPref("sankara.versao.vista", 0) + DIA > agora) return null;
    const r = await fetch(Services.prefs.getStringPref("sankara.versao.endereco", VERSOES), { credentials: "omit", cache: "no-store" });
    // Quem clicou em "Procurar" precisa saber que não houve resposta
    if (!r.ok) throw new Error(`resposta ${r.status}`);
    Services.prefs.setIntPref("sankara.versao.vista", agora);
    const v = String((await r.json()).tag_name ?? "").replace(/^v/, "");
    if (!/^\d+(\.\d+){1,3}$/.test(v) || Services.vc.compare(v, this.extension.version) <= 0) return null;
    this.avisarVersao(v);
    return v;
  }

  avisarVersao(v) {
    const pagina = `${GITHUB}/Sankara-Browser/releases/tag/v${v}`;
    const abrir = () => Services.wm.getMostRecentWindow("navigator:browser")?.openTrustedLinkIn(pagina, "tab");
    const novidades = { label: "Ver novidades", callback: () => { abrir(); return true; } };
    const botoes = Services.env.get("SANKARA_TIPO") === "appimage"
      ? [{ label: "Atualizar", callback: () => { this.atualizar(v, abrir); } }, novidades]
      : [{ label: "Baixar", callback: abrir }];
    this.faixa("sankara-versao", `O Sankara ${v} está disponível.`, botoes);
  }

  async atualizar(v, abrir) {
    const baixando = await this.faixa("sankara-baixando", `Baixando o Sankara ${v}…`, []);
    const codigo = await this.lancador("--atualizar", v);
    baixando?.close?.();
    // 4: o arquivo já é o da versão nova, só falta reabrir
    if (codigo && codigo !== 4) {
      this.faixa("sankara-falha", "A atualização não terminou. O seu Sankara continua como estava.", [{ label: "Baixar pelo site", callback: abrir }]);
      return;
    }
    this.faixa("sankara-pronto", `O Sankara ${v} está pronto. Falta reabrir o navegador.`, [{
      label: "Reabrir agora",
      callback: () => {
        const cancelar = Cc["@mozilla.org/supports-PRBool;1"].createInstance(Ci.nsISupportsPRBool);
        Services.obs.notifyObservers(cancelar, "quit-application-requested");
        if (cancelar.data) return;
        // As abas de agora voltam na próxima abertura, só desta vez
        Services.prefs.setBoolPref("browser.sessionstore.resume_session_once", true);
        lazy.Subprocess.call({ command: Services.env.get("SANKARA_LANCADOR"), arguments: ["--reabrir"], stderr: "ignore" })
          .then(() => Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit));
      },
    }]);
  }

  observar(assunto, f) {
    Services.obs.addObserver(f, assunto);
    this.fim.push(() => Services.obs.removeObserver(f, assunto));
  }

  // ── Nome: os nossos textos entram na frente dos originais ─────────
  nome() {
    const res = Services.io.getProtocolHandler("resource").QueryInterface(Ci.nsIResProtocolHandler);
    const reg = L10nRegistry.getInstance();
    const fontes = [["sankara-textos", "l10n/"]];
    if (Services.appinfo.version.startsWith(MOTOR_CONFERIDO)) fontes.push(["sankara-termos", "termos/"]);
    for (const [nome, pasta] of fontes) {
      res.setSubstitution(nome, Services.io.newURI(pasta, null, this.extension.rootURI));
      if (!reg.hasSource(nome))
        reg.registerSources([new L10nFileSource(nome, "app", ["pt-BR", "en-US"], `resource://${nome}/{locale}/`)]);
      this.fontes.push(nome);
    }
    this.retraduzir();
  }

  // Janelas já abertas traduzem de novo com o nome novo
  retraduzir() {
    Services.obs.notifyObservers(null, "intl:app-locales-changed");
  }

  // ── Logos: o endereço original passa a apontar para o nosso ───────
  logos() {
    const troca = (onde, arq) => ["override", "chrome://" + onde, this.extension.rootURI.resolve(arq)];
    this.chrome = Cc["@mozilla.org/addons/addon-manager-startup;1"]
      .getService(Ci.amIAddonManagerStartup)
      .registerChrome(Services.io.newURI("manifest.json", null, this.extension.rootURI), [
        ...MARCA.map(n => troca("branding/content/" + n, "img/logo.svg")),
        ...MARCA_PEQUENA.map(n => troca("branding/content/" + n, "img/logo-pequeno.svg")),
        ...["about-wordmark.svg", "firefox-wordmark.svg"].map(n => troca("branding/content/" + n, "img/nome.svg")),
        ...MONO.map(n => troca(n, "img/arvore.svg")),
        ...ILUSTRACOES.map(n => troca(n, "img/logo.svg")),
        troca("browser/skin/privatebrowsing/fox-tail.svg", "img/vazio.svg"),
        troca("branding/locale/brand.properties", "img/marca.properties"),
      ]);
  }

  // ── Cores do tema nas páginas internas ────────────────────────────
  pintar(t) {
    const cor = /^#[0-9a-f]{6}$/i;
    if (!t || !["janela", "campo", "aba", "pagina", "texto", "texto2", "destaque", "sobre"].every(k => cor.test(t[k]))) return;
    const css = `@-moz-document url-prefix("about:"), url-prefix("chrome:") {
      :root:not(#main-window) {
        accent-color: ${t.destaque} !important;
        --color-accent-primary: ${t.destaque} !important;
        --color-accent-primary-hover: color-mix(in srgb, ${t.destaque} 86%, ${t.texto}) !important;
        --color-accent-primary-active: color-mix(in srgb, ${t.destaque} 72%, ${t.texto}) !important;
        --color-accent-primary-selected: ${t.destaque} !important;
        --button-background-color-primary: ${t.destaque} !important;
        --button-text-color-primary: ${t.sobre} !important;
        --button-text-color-primary-hover: ${t.sobre} !important;
        --button-text-color-primary-active: ${t.sobre} !important;
        --text-color-accent-primary-selected: ${t.sobre} !important;
        --link-color: ${t.destaque} !important;
        --link-color-hover: color-mix(in srgb, ${t.destaque} 80%, ${t.texto}) !important;
        --link-color-active: color-mix(in srgb, ${t.destaque} 70%, ${t.texto}) !important;
        --link-color-visited: ${t.destaque} !important;
        --focus-outline-color: ${t.destaque} !important;
        --border-color-selected: ${t.destaque} !important;
      }
    }
    @-moz-document regexp("about:(?!reader|blank|srcdoc|pdf|devtools|debugging|license|mozilla).*") {
      :root {
        --background-color-canvas: ${t.pagina} !important;
        --in-content-page-background: ${t.pagina} !important;
        --in-content-page-color: ${t.texto} !important;
        --text-color: ${t.texto} !important;
        --background-color-box: color-mix(in srgb, ${t.pagina} 55%, ${t.janela}) !important;
        --in-content-box-background: color-mix(in srgb, ${t.pagina} 55%, ${t.janela}) !important;
        --background-color-information: color-mix(in srgb, ${t.destaque} 16%, ${t.pagina}) !important;
        --input-text-background-color: color-mix(in srgb, ${t.pagina} 45%, ${t.janela}) !important;
        --input-text-color: ${t.texto} !important;
        --table-background-color: ${t.pagina} !important;
        --table-row-background-color: ${t.pagina} !important;
        --table-row-background-color-alternate: ${t.janela} !important;
        --newtab-background-color: ${t.pagina} !important;
        --newtab-background-color-secondary: ${t.janela} !important;
        --newtab-text-primary-color: ${t.texto} !important;
        --newtab-primary-action-background: ${t.destaque} !important;
      }
      .ai-controls-description {
        --ai-controls-description-background-color: color-mix(in srgb, ${t.destaque} 14%, ${t.pagina}) !important;
        --ai-controls-description-image-margin: 104px !important;
      }
      moz-promo {
        --promo-background-color-vibrant: color-mix(in srgb, ${t.destaque} 14%, ${t.pagina}) !important;
        --promo-border-color-vibrant: color-mix(in srgb, ${t.destaque} 45%, ${t.pagina}) !important;
        --promo-message-text-color-vibrant: ${t.texto} !important;
        --promo-heading-text-color-vibrant: ${t.texto} !important;
      }
    }
    @-moz-document url-prefix("about:protections") {
      :root { --social-color: ${t.destaque} !important; --social-highlight-color: ${t.destaque} !important; }
    }
    @-moz-document url-prefix("about:privatebrowsing") {
      html.private, html.private body { background: ${t.pagina} !important; color: ${t.texto} !important; }
      content-search-handoff-ui {
        --content-search-handoff-ui-background-color: ${t.campo} !important;
        --content-search-handoff-ui-color: ${t.texto} !important;
        --content-search-handoff-ui-fill: ${t.texto} !important;
        --content-search-handoff-ui-border-color: ${t.aba} !important;
        --content-search-handoff-ui-unfocused-border-color: ${t.aba} !important;
        --content-search-handoff-ui-border-width: 1px !important;
      }
      .info-border { background: ${t.janela} !important; }
      .info { background: transparent !important; color: ${t.texto} !important; }
      .info a { color: ${t.destaque} !important; }
    }`;
    const uri = Services.io.newURI("data:text/css;charset=utf-8," + encodeURIComponent(css));
    const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
    if (this.folha?.equals(uri)) return;
    sss.loadAndRegisterSheet(uri, sss.USER_SHEET);
    if (this.folha) sss.unregisterSheet(this.folha, sss.USER_SHEET);
    this.folha = uri;
  }

  // ── Favoritar e traduzir: botões fixos na barra ──────────────────
  botoes() {
    const criar = (id, rotulo, aoClicar) => {
      lazy.CustomizableUI.createWidget({
        id, type: "button", label: rotulo, tooltiptext: rotulo, removable: true,
        defaultArea: lazy.CustomizableUI.AREA_NAVBAR,
        onCommand: ev => tentar(rotulo, () => aoClicar(ev.target.ownerDocument.defaultView, ev)),
      });
      this.fim.push(() => lazy.CustomizableUI.destroyWidget(id));
    };
    criar("sankara-redes", "Redes sociais", w => {
      const raiz = w.document.getElementById("sankara-social");
      if (!raiz) return;
      if (!raiz.hidden) raiz.fechar(); // escondida, não pode continuar tocando som
      raiz.hidden = !raiz.hidden;
      Services.prefs.setBoolPref("sankara.social.visivel", !raiz.hidden);
    });
    criar("sankara-traduzir", "Traduzir esta página", (w, ev) => {
      // Dentro do "»" o botão não serve de apoio: o painel abre no menu principal
      const naBarra = !ev.target.closest("panel, panelview");
      const menu = w.document.getElementById("PanelUI-menu-button");
      if (naBarra) return w.FullPageTranslationsPanel.open(ev);
      const noMenu = new w.Event("command"); // o motor só aceita um evento de verdade
      Object.defineProperty(noMenu, "target", { value: menu });
      return w.FullPageTranslationsPanel.open(noMenu);
    });
    criar("sankara-favorito", "Favoritar esta página", w => {
      w.PlacesCommandHook.bookmarkPage();
    });
  }

  // ── Redes sociais ao lado da página ───────────────────────────────
  // Preferência: ausente = ainda não perguntamos; "" = a pessoa não quer
  separadas = {};

  redes() {
    return Services.prefs.getStringPref("sankara.social", "").split(",").filter(k => k in REDES);
  }

  gravarRedes(lista) {
    if (!this.redes().length) Services.prefs.clearUserPref("sankara.social.visivel"); // ao ligar, a barra aparece
    Services.prefs.setStringPref("sankara.social", lista.filter(k => k in REDES).join(","));
    for (const w of Services.wm.getEnumerator("navigator:browser")) tentar("redes", () => this.social(w));
  }

  verRedes() {
    const w = Services.wm.getMostRecentWindow("navigator:browser");
    if (Services.prefs.prefHasUserValue("sankara.social") || !w || lazy.PrivateBrowsingUtils.isWindowPrivate(w)) return;
    this.faixa("sankara-social", "Quer deixar suas redes sociais em uma barra ao lado das páginas? Instagram, TikTok, X, Reddit e WhatsApp.", [
      { label: "Quero", callback: () => { this.gravarRedes(Object.keys(REDES)); } },
      { label: "Não, obrigado", callback: () => { this.gravarRedes([]); } },
    ], () => this.gravarRedes([]));
  }

  // As extensões só agem em abas. O painel ganha um número de aba que só elas enxergam: assim o
  // bloqueador e o modo escuro funcionam nele, sem que ele apareça na lista de abas
  comoAba() {
    const { tabTracker } = lazy.ExtensionParent.apiManager.global;
    const original = tabTracker.getTabForBrowser;
    tabTracker.getTabForBrowser = b => b.sankaraAba ?? original.call(tabTracker, b);
    this.fim.push(() => { tabTracker.getTabForBrowser = original; });
  }

  social(w) {
    const d = w.document;
    // Sem barra em janelas privativas nem nas janelinhas que os sites abrem
    const quais = lazy.PrivateBrowsingUtils.isWindowPrivate(w) || !w.toolbar.visible ? [] : this.redes();
    d.documentElement.toggleAttribute("sankara-social", !!quais.length);
    const raiz = d.getElementById("sankara-social");
    if (!quais.length) return raiz?.desmontar();
    if (raiz) return raiz.montar(quais);
    this.montarSocial(w, quais);
  }

  // Janela só da rede, para usar junto com o navegador. É uma página comum, com o mesmo login
  janelaSeparada(w, url, k) {
    const dados = Cc["@mozilla.org/array;1"].createInstance(Ci.nsIMutableArray);
    const endereco = Cc["@mozilla.org/supports-string;1"].createInstance(Ci.nsISupportsString);
    endereco.data = url;
    const nada = [null, null, null, null, null, null]; // na ordem que o motor espera
    const [largura, altura] = k === "whatsapp" ? [960, 800] : [480, 820];
    for (const v of [endereco, null, ...nada, Services.scriptSecurityManager.createNullPrincipal({})]) dados.appendElement(v);
    return Services.ww.openWindow(w, w.AppConstants.BROWSER_CHROME_URL, "_blank",
      `chrome,dialog=no,titlebar,close,minimizable,resizable,scrollbars,location,width=${largura},height=${altura}`, dados);
  }

  montarSocial(w, primeiras) {
    const d = w.document;
    const { tabTracker } = lazy.ExtensionParent.apiManager.global;
    const pedidos = w.PopupNotifications;
    const endereco = k => Services.prefs.getStringPref("sankara.social.url." + k, REDES[k].url);
    const x = (tag, atributos = {}, ...filhos) => {
      const e = d.createXULElement(tag);
      for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, v);
      e.append(...filhos);
      return e;
    };
    const botao = (classe, dica, f) => {
      const b = x("toolbarbutton", { class: "sk-social " + classe, tooltiptext: dica });
      b.addEventListener("command", f);
      return b;
    };
    const paineis = x("vbox", { class: "paineis", flex: "1" });
    const titulo = x("label", { class: "titulo", flex: "1", crop: "end" });
    const trilho = x("vbox", { class: "trilho", role: "toolbar", "aria-label": "Redes sociais" });
    const divisor = x("box", { class: "divisor" });
    const todas = () => [...paineis.children].map(moldura => moldura.firstElementChild);
    const atual = () => (area.hidden ? null : todas().find(nav => !nav.parentNode.hidden));
    const site = uri => { try { return Services.eTLD.getBaseDomain(uri); } catch { return ""; } };

    const intitular = nav => {
      const { nome, url } = REDES[nav.dataset.rede];
      const uri = nav.currentURI;
      // Fora do site da rede, mostra o endereço de verdade
      const fora = /^https?$/.test(uri?.scheme) && site(uri) !== site(Services.io.newURI(url));
      titulo.setAttribute("value", fora ? uri.displayHostPort : nome);
    };
    const mostrarPedidos = () => {
      const nav = atual();
      if (nav && pedidos.getNotificationsForBrowser(nav).length) pedidos._reshowNotifications(topo, nav);
    };
    const tirar = (nav, janelaFechando = false) => {
      pedidos.remove([...pedidos.getNotificationsForBrowser(nav)], true);
      tabTracker.emitRemoved(nav.sankaraAba, janelaFechando);
      nav.parentNode.remove();
    };
    const esconder = nav => {
      // O WhatsApp segue ligado, para receber mensagens; os outros param o som e liberam memória
      if (nav.dataset.rede !== "whatsapp") return tirar(nav);
      nav.parentNode.hidden = true;
      nav.docShellIsActive = false;
    };
    const fechar = () => {
      const nav = atual();
      if (nav) esconder(nav);
      area.hidden = divisor.hidden = veu.hidden = true;
      for (const b of trilho.children) b.removeAttribute("aberta");
      pedidos.anchorVisibilityChange();
    };
    const separar = () => {
      const nav = atual();
      const url = nav?.currentURI?.spec ?? "";
      if (!/^https?:/.test(url)) return;
      const k = nav.dataset.rede;
      fechar();
      if (k === "whatsapp") tirar(nav); // ele só funciona em um lugar por vez
      this.separadas[k] = this.janelaSeparada(w, url, k);
    };
    // Notificações de cada rede, em separado. É a mesma permissão do site: vale também nas abas
    const AVISOS = "desktop-notification";
    const dono = k => Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI(endereco(k)), {});
    const avisa = k => Services.perms.testPermissionFromPrincipal(dono(k), AVISOS) === Services.perms.ALLOW_ACTION;
    const sino = botao("sino", "", () => {
      const k = atual()?.dataset.rede;
      if (k) Services.perms.addFromPrincipal(dono(k), AVISOS, avisa(k) ? Services.perms.DENY_ACTION : Services.perms.ALLOW_ACTION);
    });
    const verSino = () => {
      const k = atual()?.dataset.rede;
      if (!k) return;
      const sim = avisa(k);
      sino.toggleAttribute("ligado", sim);
      sino.setAttribute("aria-pressed", sim);
      sino.setAttribute("tooltiptext", `Notificações do ${REDES[k].nome}: ${sim ? "ligadas" : "desligadas"}`);
    };
    // Os pedidos de permissão do painel apontam para o topo dele
    const topo = x("hbox", { id: "sankara-social-topo", class: "topo", align: "center" }, titulo,
      sino,
      botao("recarregar", "Recarregar", () => atual()?.reload()),
      botao("em-aba", "Abrir em uma janela separada", separar),
      botao("fechar", "Fechar", fechar));
    const area = x("vbox", { class: "area" }, topo, paineis);
    // Em janela estreita o painel fica por cima da página, e um clique fora dele o fecha
    const veu = x("box", { class: "veu" });
    veu.addEventListener("click", fechar);
    area.hidden = divisor.hidden = veu.hidden = true;

    const pref = k => "sankara.social.largura." + k;
    const medir = () => {
      const k = atual()?.dataset.rede;
      if (!k) return;
      const largura = Services.prefs.getIntPref(pref(k), REDES[k].largura ?? 400);
      const estreita = w.innerWidth - largura < 620;
      raiz.toggleAttribute("por-cima", estreita);
      divisor.hidden = estreita;
      veu.hidden = !estreita;
      area.style.width = largura + "px";
    };
    divisor.addEventListener("pointerdown", ev => {
      if (ev.button) return;
      const inicio = ev.clientX - area.getBoundingClientRect().width;
      const mover = e => { area.style.width = Math.max(320, Math.min(e.clientX - inicio, w.innerWidth * 0.6)) + "px"; };
      divisor.setPointerCapture(ev.pointerId);
      raiz.toggleAttribute("arrastando", true);
      divisor.addEventListener("pointermove", mover);
      divisor.addEventListener("lostpointercapture", () => {
        divisor.removeEventListener("pointermove", mover);
        raiz.toggleAttribute("arrastando", false);
        const k = atual()?.dataset.rede;
        if (k) Services.prefs.setIntPref(pref(k), Math.round(area.getBoundingClientRect().width));
        medir();
      }, { once: true });
    });

    const criar = k => {
      // Página comum da internet: mesmo isolamento, bloqueador e login das abas
      const nav = x("browser", { type: "content", remote: "true", maychangeremoteness: "true", flex: "1",
        messagemanagergroup: "browsers", tooltip: "aHTMLTooltip", contextmenu: "contentAreaContextMenu",
        autocompletepopup: "PopupAutoComplete", disableglobalhistory: "true",
        "data-rede": k });
      nav.popupnotificationanchor = topo;
      nav.sankaraAba = {
        linkedBrowser: nav, linkedPanel: "sankara-social", documentGlobal: w, ownerDocument: d, get parentNode() { return nav.isConnected ? nav.parentNode : null; },
        hasAttribute: () => false, getAttribute: () => null, _tPos: -1, hidden: true, pinned: false, selected: false,
        multiselected: false, muted: false, soundPlaying: false, undiscardable: true, userContextId: 0, lastAccessed: Date.now(),
      };
      // Fechar uma página do painel não pode fechar uma aba
      nav.addEventListener("DOMWindowClose", ev => ev.stopPropagation());
      // Os avisos de segurança do motor são mais largos que o painel
      const ajustar = () => { nav.fullZoom = /^about:(certerror|neterror|blocked)/.test(nav.documentURI?.spec) ? 0.7 : REDES[k].zoom ?? 1; };
      const preparar = () => {
        ajustar();
        nav.messageManager.loadFrameScript("data:text/javascript;charset=utf-8," + encodeURIComponent(LINKS_EM_ABA), false);
        nav.messageManager.addMessageListener("Sankara:Link", ({ data }) => {
          if (/^https?:/.test(data)) w.openWebLinkIn(data, "tab");
        });
      };
      nav.addEventListener("DidChangeBrowserRemoteness", preparar);
      // O motor procura uma moldura com esta classe para mostrar os alertas da página
      paineis.append(x("stack", { class: "sidebar-browser-stack", flex: "1" }, nav));
      preparar();
      const carregar = () => nav.loadURI(Services.io.newURI(endereco(k)),
        { triggeringPrincipal: Services.scriptSecurityManager.createNullPrincipal({}) });
      nav.sankaraOlho = {
        QueryInterface: ChromeUtils.generateQI(["nsIWebProgressListener", "nsISupportsWeakReference"]),
        onLocationChange: (progresso, _pedido, uri, sinais) => {
          if (!progresso.isTopLevel) return;
          // "Voltar" em um aviso de segurança leva à página inicial; aqui, volta para a rede
          if (uri.schemeIs("moz-extension")) return carregar();
          ajustar();
          if (!(sinais & Ci.nsIWebProgressListener.LOCATION_CHANGE_SAME_DOCUMENT)) pedidos.remove([...pedidos.getNotificationsForBrowser(nav)], true);
          if (nav === atual()) intitular(nav);
        },
      };
      nav.addProgressListener(nav.sankaraOlho, Ci.nsIWebProgress.NOTIFY_LOCATION);
      carregar();
      return nav;
    };
    const abrir = k => {
      const antes = atual();
      if (antes) esconder(antes);
      for (const b of trilho.children) b.toggleAttribute("aberta", b.dataset.rede === k);
      const nav = todas().find(b => b.dataset.rede === k) ?? criar(k);
      nav.parentNode.hidden = area.hidden = false;
      nav.docShellIsActive = true;
      titulo.setAttribute("value", REDES[k].nome);
      if (nav.currentURI?.spec !== "about:blank") intitular(nav);
      medir();
      verSino();
      pedidos.anchorVisibilityChange();
      mostrarPedidos();
    };

    const raiz = x("hbox", { id: "sankara-social" }, trilho, area, divisor, veu);
    raiz.fechar = fechar;
    // Ligar ou desligar uma rede não mexe nas outras que estão abertas
    raiz.montar = quais => {
      const aberta = atual()?.dataset.rede;
      if (aberta && !quais.includes(aberta)) fechar();
      for (const nav of todas()) if (!quais.includes(nav.dataset.rede)) tirar(nav);
      trilho.replaceChildren(...quais.map(k => {
        const b = botao("rede", REDES[k].nome, () => {
          if (b.hasAttribute("aberta")) return fechar();
          const separada = this.separadas[k];
          if (separada && !separada.closed) return separada.focus();
          abrir(k);
        });
        b.dataset.rede = k;
        b.toggleAttribute("aberta", k === atual()?.dataset.rede);
        b.style.listStyleImage = `url("${this.extension.rootURI.resolve(REDES[k].icone)}")`;
        return b;
      }));
      raiz.hidden = !Services.prefs.getBoolPref("sankara.social.visivel", true);
    };
    // O motor só mostra pedidos de permissão da aba ativa; o painel aberto também está à vista
    const ativo = pedidos._isActiveBrowser;
    pedidos._isActiveBrowser = b => (b.sankaraAba ? b === atual() : ativo.call(pedidos, b));
    // O motor redesenha os pedidos da aba nesses momentos; os do painel voltam em seguida
    const voltarPedidos = () => w.setTimeout(mostrarPedidos, 0);
    Services.obs.addObserver(verSino, "perm-changed");
    const aoSair = () => {
      Services.obs.removeObserver(verSino, "perm-changed");
      for (const nav of todas()) tirar(nav, true);
    };
    w.addEventListener("resize", medir);
    w.addEventListener("unload", aoSair, { once: true });
    w.gBrowser.tabContainer.addEventListener("TabSelect", voltarPedidos);
    w.addEventListener("activate", voltarPedidos);
    raiz.desmontar = () => {
      fechar();
      for (const nav of todas()) tirar(nav);
      Services.obs.removeObserver(verSino, "perm-changed");
      w.removeEventListener("resize", medir);
      w.removeEventListener("unload", aoSair);
      w.gBrowser.tabContainer.removeEventListener("TabSelect", voltarPedidos);
      w.removeEventListener("activate", voltarPedidos);
      pedidos._isActiveBrowser = ativo;
      raiz.remove();
    };
    raiz.montar(primeiras);
    d.getElementById("browser").prepend(raiz);
  }

  // Quem já usava a versão 1.0 tem a barra salva sem estes botões: entram uma vez, perto do
  // endereço, para não serem os primeiros a ir para o "»". Depois, a pessoa pode mover.
  posicionar() {
    if (Services.prefs.getBoolPref("sankara.botoes.postos", false)) return;
    const C = lazy.CustomizableUI;
    const depois = C.getPlacementOfWidget("stop-reload-button") ?? C.getPlacementOfWidget("urlbar-container");
    ["sankara-favorito", "sankara-traduzir"].forEach(id => C.addWidgetToArea(id, C.AREA_NAVBAR, depois.position + 1));
    C.addWidgetToArea("sankara-redes", C.AREA_NAVBAR, 0);
    Services.prefs.setBoolPref("sankara.botoes.postos", true);
  }

  // Onde o painel deve abrir: no botão ou no "»", quando ele não coube na barra
  ancora(w, id) {
    return lazy.CustomizableUI.getWidget(id)?.forWindow(w)?.anchor;
  }

  // O motor ancora esses painéis em ícones do campo de endereço que ficam escondidos
  ancorar(w) {
    const eu = this;
    Object.defineProperty(w.BookmarkingUI, "anchor", { configurable: true, get: () => eu.ancora(w, "sankara-favorito") });
    // Copia para os nossos botões o estado que o motor marca nos dele
    const espelhar = (de, atributo, id, nosso) => {
      const o = w.document.getElementById(de);
      if (!o) return;
      const f = () => lazy.CustomizableUI.getWidget(id)?.forWindow(w)?.node?.toggleAttribute(nosso, o.hasAttribute(atributo));
      const olho = new w.MutationObserver(f);
      olho.observe(o, { attributes: true, attributeFilter: [atributo] });
      f();
    };
    espelhar("star-button", "starred", "sankara-favorito", "favorito");
    if (!w.FullPageTranslationsPanel) return;
    // O motor passa a tratar o nosso botão como o dele: abre o painel ali e marca o estado nele
    const no = lazy.CustomizableUI.getWidget("sankara-traduzir")?.forWindow(w)?.node;
    if (!no) return;
    // "hidden" significa que a página não precisa de tradução: apaga o botão em vez de sumir com ele
    Object.defineProperty(no, "hidden", {
      configurable: true,
      get: () => no.hasAttribute("sem-uso"),
      set: v => no.toggleAttribute("sem-uso", !!v),
    });
    no.hidden = true;
    w.FullPageTranslationsPanel.buttonElements.button = no;
  }

  // ── Janelas do navegador: título, ajuda e troca de aba ────────────
  ligar(w) {
    const g = w.gBrowser;
    if (!g || w.sankara) return;
    const titulo = g.getWindowTitleForBrowser;
    const ajuda = w.openHelpLink;
    w.sankara = { titulo, ajuda };
    g.tabContainer.addEventListener("TabSelect", this.aoTrocar);
    tentar("redes", () => this.social(w));
    tentar("posição dos botões", () => this.posicionar());
    tentar("lugar dos painéis", () => this.ancorar(w));
    // O motor guarda o nome do título antes de a extensão carregar
    g.getWindowTitleForBrowser = function (b) {
      return titulo.call(this, b).replace(/(?:Mozilla )?Firefox(?: Developer Edition| Nightly| ESR)?(?=( Private Browsing| — .*|)$)/, "Sankara Browser");
    };
    g.updateTitlebar();
    // Ao serem instaladas, algumas extensões abrem uma página delas por cima; ela fica aberta, mas atrás
    const vistas = () => Services.prefs.getStringPref("sankara.estreias", "").split(",");
    const aoAbrir = ev => {
      const antes = g.selectedTab;
      const nav = ev.target.linkedBrowser;
      const olhar = {
        onLocationChange: (progresso, pedido, uri) => {
          const boasVindas = BOAS_VINDAS.find(([, endereco]) => endereco.test(uri.spec))?.[0];
          if (!boasVindas) return;
          nav.removeProgressListener(olhar);
          if (vistas().includes(boasVindas)) return;
          Services.prefs.setStringPref("sankara.estreias", [...vistas().filter(Boolean), boasVindas].join(","));
          if (g.selectedTab !== ev.target) return;
          g.selectedTab = antes !== ev.target && antes.isConnected ? antes : g.tabs[0];
        },
        QueryInterface: ChromeUtils.generateQI(["nsIWebProgressListener", "nsISupportsWeakReference"]),
      };
      nav.addProgressListener(olhar, Ci.nsIWebProgress.NOTIFY_LOCATION);
      w.setTimeout(() => { try { nav.removeProgressListener(olhar); } catch {} }, 30000);
    };
    if (BOAS_VINDAS.some(([n]) => !vistas().includes(n))) g.tabContainer.addEventListener("TabOpen", aoAbrir);
    // Sem endereço técnico na barra enquanto a nossa ajuda está aberta
    const paginaAjuda = this.extension.baseURI.resolve("ajuda.html");
    if (w.gInitialPages && !w.gInitialPages.includes(paginaAjuda)) w.gInitialPages.push(paginaAjuda);
    // F1 e o menu Ajuda abrem a nossa página; os demais tópicos continuam no lugar deles
    w.openHelpLink = topico => (topico === "firefox-help" ? this.abrirAjuda(w) : ajuda.call(w, topico));
  }

  abrirAjuda(w, parte = "") {
    const url = this.extension.baseURI.resolve("ajuda.html");
    const aba = w.gBrowser.tabs.find(a => a.linkedBrowser.currentURI?.spec.split("#")[0] === url);
    if (aba && !parte) w.gBrowser.selectedTab = aba;
    else w.gBrowser.selectedTab = w.gBrowser.addTab(url + parte, { triggeringPrincipal: this.extension.principal });
  }

  // ── Documentos internos que precisam de peças nossas ──────────────
  documento(d) {
    const url = d.documentURI ?? "";
    if (url === "chrome://browser/content/aboutDialog.xhtml") this.sobre(d);
    else if (/^about:(preferences|settings)/.test(url)) this.configuracoes(d);
    else if (/^about:firefoxview/.test(url)) {
      // Página do motor que não faz parte do Sankara: vira uma nova aba
      const nav = d.defaultView.browsingContext.top.embedderElement;
      const j = nav?.ownerDocument.defaultView;
      j?.setTimeout(() => nav.loadURI(Services.io.newURI(j.BROWSER_NEW_TAB_URL), {
        triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
      }), 150);
    }
  }

  sobre(d) {
    if (d.getElementById("sankara-sobre")) return;
    const el = (tag, classe, texto) => {
      const e = d.createElementNS(HTML, tag);
      if (classe) e.className = classe;
      if (texto) e.textContent = texto;
      return e;
    };
    const img = (classe, arq) => {
      const e = el("img", classe);
      e.src = this.extension.rootURI.resolve(arq);
      e.alt = "";
      return e;
    };
    const raiz = el("div");
    raiz.id = "sankara-sobre";
    const alto = el("div", "alto");
    const dados = el("div", "dados");
    const estado = el("div", "estado");
    // As peças de atualização são as do motor, com os textos e botões dele
    estado.append(d.getElementById("updateIcon"), d.getElementById("updateDeck"));
    const motor = el("div", "motor");
    motor.append("Motor ", d.getElementById("version"));
    dados.append(el("h1", "", "Sankara Browser"), el("p", "versao", "Versão " + this.extension.version), estado, motor);
    alto.append(img("icone", "img/logo.svg"), dados);

    const baixo = el("div", "baixo");
    const link = el("a", "", GITHUB.replace("https://", ""));
    link.href = GITHUB;
    link.addEventListener("click", e => {
      e.preventDefault();
      d.defaultView.openTrustedLinkIn(GITHUB, "tab");
    });
    const frase = el("blockquote", "", "“Olhando para o céu e respirando fundo, compreendo que o Linux mudou a minha vida. Sempre amarei esse sistema operacional: ele me deu vontade de viver novamente, uma profissão e me fez achar o meu caminho.”");
    baixo.append(img("autor", "img/autor.png"), el("p", "criador", "Criado por Mendes"), link, frase,
      el("p", "assina", "Mendes"), el("p", "homenagem", "Em homenagem a Thomas Sankara (1949–1987)"),
      el("p", "credito", "Motor: Firefox, da Mozilla"));
    raiz.append(alto, baixo);

    const folha = el("link");
    folha.rel = "stylesheet";
    folha.href = this.extension.rootURI.resolve("img/sobre.css");
    d.documentElement.append(folha);
    const antigo = d.getElementById("aboutDialogContainer");
    antigo.before(raiz);
    antigo.hidden = true;
    folha.addEventListener("load", () => d.defaultView.requestAnimationFrame(() => {
      // Só aumenta; numa janela lado a lado, quem manda no tamanho é o sistema
      if (d.defaultView.innerHeight < raiz.scrollHeight || d.defaultView.innerWidth < raiz.scrollWidth) d.defaultView.sizeToContent();
    }), { once: true });
  }

  configuracoes(d) {
    const w = d.defaultView;
    const ajuda = (e, parte) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.abrirAjuda(w.browsingContext.topChromeWindow, parte);
    };
    // A ajuda abre a página local e "Escolher um tema" abre a nossa paleta
    w.addEventListener("click", e => {
      const ids = e.composedPath().map(n => n.id);
      if (ids.some(i => ["helpButton", "supportGetHelp", "setting-control-supportGetHelp"].includes(i))) ajuda(e);
      else if (ids.includes("policies-container-content")) ajuda(e, "#definicoes");
      else if (ids.some(i => /web-appearance-manage-themes-link$/.test(i ?? ""))) {
        e.preventDefault();
        e.stopImmediatePropagation();
        lazy.ExtensionParent.apiManager.global.browserActionFor(this.extension)?.openPopup(w.browsingContext.topChromeWindow, true);
      }
    }, true);
    // Navegador padrão: no lugar da opção do motor, que apontaria para ele sem o nosso perfil
    const porPadrao = () => tentar("opção do navegador padrão", () => {
      if (!Services.env.get("SANKARA_LANCADOR")) return;
      for (const grupo of d.querySelectorAll('setting-group:is([groupid="defaultBrowser"], [groupid="defaultBrowserHome"])')) {
        if (grupo.nextElementSibling?.classList.contains("sankara-padrao")) continue;
        const cartao = d.createElementNS(HTML, "moz-card");
        cartao.className = "sankara-padrao";
        // Acompanha a seção do motor quando a página troca de categoria
        for (const a of ["data-category", "data-subcategory"]) if (grupo.hasAttribute(a)) cartao.setAttribute(a, grupo.getAttribute(a));
        cartao.hidden = grupo.hidden;
        const texto = d.createElementNS(HTML, "p");
        texto.style.marginBlock = "0 12px";
        texto.setAttribute("role", "status");
        const botao = d.createElementNS(HTML, "moz-button");
        botao.setAttribute("label", "Definir como padrão");
        const mostrar = sim => {
          texto.textContent = sim ? "O Sankara é o seu navegador padrão." : "O Sankara não é o seu navegador padrão. Links de outros programas abrem em outro lugar.";
          botao.hidden = sim;
        };
        const ver = () => this.ePadrao().then(mostrar, () => mostrar(false));
        texto.textContent = "Verificando o navegador padrão…";
        botao.hidden = true;
        botao.addEventListener("click", async () => {
          botao.disabled = true;
          const ok = await this.definirPadrao().catch(() => false);
          botao.disabled = false;
          mostrar(ok);
          if (!ok) texto.textContent = "Não consegui definir o Sankara como padrão. Use as configurações do sistema.";
        });
        cartao.append(texto, botao);
        grupo.after(cartao);
        ver();
        // A escolha pode mudar fora do navegador
        w.addEventListener("focus", ver);
      }
    });
    // Redes sociais: liga a barra e escolhe quais aparecem; as mesmas opções estão na paleta
    const porRedes = () => tentar("opção das redes sociais", () => {
      const grupo = d.querySelector('setting-group[groupid="defaultBrowserHome"]') ?? d.querySelector('setting-group[groupid="defaultBrowser"]');
      if (!grupo || d.getElementById("sankara-opcao-redes")) return;
      const cartao = d.createElementNS(HTML, "moz-card");
      cartao.id = "sankara-opcao-redes";
      for (const a of ["data-category", "data-subcategory"]) if (grupo.hasAttribute(a)) cartao.setAttribute(a, grupo.getAttribute(a));
      cartao.hidden = grupo.hidden;
      const chave = d.createElementNS(HTML, "moz-toggle");
      chave.setAttribute("label", "Redes sociais ao lado das páginas");
      chave.setAttribute("description", "Uma barra com Instagram, TikTok, X, Reddit e WhatsApp.");
      const caixas = Object.entries(REDES).map(([k, { nome }]) => {
        const c = d.createElementNS(HTML, "moz-checkbox");
        c.setAttribute("label", nome);
        c.dataset.rede = k;
        c.addEventListener("change", () => this.gravarRedes(caixas.filter(o => o.checked).map(o => o.dataset.rede)));
        return c;
      });
      const lista = d.createElementNS(HTML, "div");
      lista.style.cssText = "display: flex; flex-wrap: wrap; gap: 8px 24px; margin-top: 12px";
      lista.append(...caixas);
      const mostrar = () => {
        const quais = this.redes();
        chave.pressed = !!quais.length;
        lista.style.display = quais.length ? "flex" : "none";
        for (const c of caixas) c.checked = quais.includes(c.dataset.rede);
      };
      chave.addEventListener("toggle", () => this.gravarRedes(chave.pressed ? Object.keys(REDES) : []));
      cartao.append(chave, lista);
      const antes = grupo.nextElementSibling?.classList.contains("sankara-padrao") ? grupo.nextElementSibling : grupo;
      antes.after(cartao);
      mostrar();
      Services.prefs.addObserver("sankara.social", mostrar);
      w.addEventListener("unload", () => Services.prefs.removeObserver("sankara.social", mostrar), { once: true });
    });
    // Opção do vídeo flutuante junto das opções de mídia do motor
    const por = () => tentar("opção do vídeo", () => {
      const grupo = d.querySelector('setting-group[groupid="media"]');
      if (!grupo || d.getElementById("sankara-video")) return;
      const cartao = d.createElementNS(HTML, "moz-card");
      cartao.id = "sankara-video";
      const escolha = d.createElementNS(HTML, "moz-select");
      escolha.setAttribute("label", "Continuar o vídeo em uma janela pequena");
      escolha.setAttribute("description", "Quando um vídeo está tocando com som e você troca de aba.");
      for (const [v, r] of [["perguntar", "Perguntar"], ["sempre", "Sempre"], ["nunca", "Nunca"]]) {
        const o = d.createElementNS(HTML, "moz-option");
        o.setAttribute("value", v);
        o.setAttribute("label", r);
        escolha.append(o);
      }
      escolha.setAttribute("value", this.modo());
      escolha.addEventListener("change", () => this.gravarModo(escolha.value));
      cartao.append(escolha);
      grupo.after(cartao);
      const mudou = () => { escolha.value = this.modo(); };
      Services.prefs.addObserver(MODO, mudou);
      w.addEventListener("unload", () => Services.prefs.removeObserver(MODO, mudou), { once: true });
    });
    const olho = new w.MutationObserver(() => { por(); porPadrao(); porRedes(); });
    olho.observe(d.getElementById("mainPrefPane") ?? d.documentElement, { childList: true, subtree: true });
    por();
    porPadrao();
    porRedes();
  }

  // ── Vídeo em janela pequena ───────────────────────────────────────
  modo() {
    const m = Services.prefs.getStringPref(MODO, "perguntar");
    return MODOS.includes(m) ? m : "perguntar";
  }

  gravarModo(m) {
    if (MODOS.includes(m)) Services.prefs.setStringPref(MODO, m);
  }

  aoTrocar(ev) {
    tentar("vídeo flutuante", () => {
      const antes = ev.detail.previousTab;
      const modo = this.modo();
      if (!antes || antes.closing || !antes.soundPlaying || antes.pictureinpicture || modo === "nunca") return;
      // A opção equivalente do próprio motor, se ligada, já cuida disso
      if (Services.prefs.getBoolPref("media.videocontrols.picture-in-picture.enable-when-switching-tabs.enabled", false)) return;
      const nav = antes.linkedBrowser;
      if (lazy.PictureInPicture.getEligiblePipVideoCount(nav).totalPipCount !== 1) return;
      if (modo === "sempre") this.abrir(nav);
      else this.perguntar(ev.target.ownerDocument.defaultView, antes, nav);
    });
  }

  abrir(nav) {
    // Mesmo pedido que o botão de vídeo da barra de endereço faz
    for (const { windowGlobal, pipCount } of lazy.PictureInPicture.windowGlobalPipCountGenerator(nav)) {
      if (pipCount !== 1) continue;
      windowGlobal.getActor("PictureInPictureToggle").sendAsyncMessage("PictureInPicture:UrlbarToggle", {});
      return;
    }
  }

  async perguntar(w, aba, nav) {
    const caixa = w.gBrowser.getNotificationBox();
    if (caixa.getNotificationWithValue("sankara-video")) return;
    const abrir = () => {
      if (!aba.closing && nav.isConnected && !aba.pictureinpicture) this.abrir(nav);
    };
    const aviso = await caixa.appendNotification("sankara-video", {
      label: "Continuar o vídeo em uma janela pequena?",
      priority: caixa.PRIORITY_INFO_MEDIUM,
    }, [
      { label: "Abrir", primary: true, callback: () => { abrir(); } },
      { label: "Sempre", callback: () => { this.gravarModo("sempre"); abrir(); } },
      { label: "Nunca", callback: () => { this.gravarModo("nunca"); } },
    ]);
    // A pergunta perde o sentido quando a pessoa volta para o vídeo ou fecha a aba dele
    const sair = e => {
      if (e.target !== aba) return;
      w.gBrowser.tabContainer.removeEventListener("TabSelect", sair);
      w.gBrowser.tabContainer.removeEventListener("TabClose", sair);
      if (aviso?.isConnected) caixa.removeNotification(aviso);
    };
    w.gBrowser.tabContainer.addEventListener("TabSelect", sair);
    w.gBrowser.tabContainer.addEventListener("TabClose", sair);
  }

  onShutdown(ehSaida) {
    if (ehSaida) return;
    for (const f of this.fim) tentar("desligar", f);
    this.chrome?.destruct();
    if (this.folha) {
      const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
      sss.unregisterSheet(this.folha, sss.USER_SHEET);
    }
    for (const w of Services.wm.getEnumerator("navigator:browser")) {
      if (!w.sankara) continue;
      w.gBrowser.tabContainer.removeEventListener("TabSelect", this.aoTrocar);
      delete w.gBrowser.getWindowTitleForBrowser;
      w.openHelpLink = w.sankara.ajuda;
      delete w.sankara;
      w.gBrowser.updateTitlebar();
    }
    L10nRegistry.getInstance().removeSources(this.fontes);
    const res = Services.io.getProtocolHandler("resource").QueryInterface(Ci.nsIResProtocolHandler);
    for (const f of this.fontes) res.setSubstitution(f, null);
    this.retraduzir();
  }

  getAPI() {
    return {
      sankara: {
        tema: async cores => {
          // Guardado para a próxima abertura já nascer na cor certa
          Services.prefs.setStringPref("sankara.cores", JSON.stringify(cores));
          this.pintar(cores);
        },
        lerVideo: async () => this.modo(),
        gravarVideo: async m => this.gravarModo(m),
        lerRedes: async () => this.redes(),
        gravarRedes: async lista => this.gravarRedes(lista),
        padrao: async () => (Services.env.get("SANKARA_LANCADOR") ? this.ePadrao() : null),
        definirPadrao: async () => this.definirPadrao(),
        procurar: async () => this.verAtualizacao(true),
        motor: async () => Services.appinfo.version,
      },
    };
  }
};
