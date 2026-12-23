/* Núcleo do Sankara: nome, logos, janela Sobre, ajuda, cores das páginas internas e
   vídeo flutuante. Roda dentro do navegador e não altera nenhum arquivo do motor.
   Cada parte é isolada: se um motor novo mudar alguma coisa, só aquela parte deixa de agir. */
"use strict";
/* globals ExtensionAPI, Services, ChromeUtils, L10nRegistry, L10nFileSource, Cc, Ci */

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  ExtensionParent: "resource://gre/modules/ExtensionParent.sys.mjs",
  PictureInPicture: "resource://gre/modules/PictureInPicture.sys.mjs",
});

// Versão do motor com que extensao/termos/ foi conferida; em outra, valem os textos originais
const MOTOR_CONFERIDO = "153.";
const MODO = "sankara.video.modo"; // perguntar | sempre | nunca
const MODOS = ["perguntar", "sempre", "nunca"];
const GITHUB = "https://github.com/Mendes-Cejota";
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

    this.aoTrocar = this.aoTrocar.bind(this);
    this.observar("browser-delayed-startup-finished", w => tentar("janela", () => this.ligar(w)));
    this.observar("chrome-document-loaded", d => tentar("documento", () => this.documento(d)));
    for (const w of Services.wm.getEnumerator("navigator:browser")) tentar("janela", () => this.ligar(w));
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

  // ── Janelas do navegador: título, ajuda e troca de aba ────────────
  ligar(w) {
    const g = w.gBrowser;
    if (!g || w.sankara) return;
    const titulo = g.getWindowTitleForBrowser;
    const ajuda = w.openHelpLink;
    w.sankara = { titulo, ajuda };
    g.tabContainer.addEventListener("TabSelect", this.aoTrocar);
    // O motor guarda o nome do título antes de a extensão carregar
    g.getWindowTitleForBrowser = function (b) {
      return titulo.call(this, b).replace(/(?:Mozilla )?Firefox(?: Developer Edition| Nightly| ESR)?(?=( Private Browsing| — .*|)$)/, "Sankara Browser");
    };
    g.updateTitlebar();
    // Ao ser instalado, o Dark Reader abre a página dele por cima; ela fica aberta, mas atrás
    if (!Services.prefs.getBoolPref("sankara.estreia", false)) {
      const aoAbrir = ev => {
        const antes = g.selectedTab;
        const nav = ev.target.linkedBrowser;
        w.setTimeout(() => {
          if (!/^https:\/\/darkreader\.org\/help/.test(nav.currentURI?.spec ?? "") || g.selectedTab !== ev.target) return;
          g.selectedTab = antes !== ev.target && antes.isConnected ? antes : g.tabs[0];
          Services.prefs.setBoolPref("sankara.estreia", true);
          g.tabContainer.removeEventListener("TabOpen", aoAbrir);
        }, 1200);
      };
      g.tabContainer.addEventListener("TabOpen", aoAbrir);
    }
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
    const olho = new w.MutationObserver(por);
    olho.observe(d.getElementById("mainPrefPane") ?? d.documentElement, { childList: true, subtree: true });
    por();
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
        motor: async () => Services.appinfo.version,
      },
    };
  }
};
