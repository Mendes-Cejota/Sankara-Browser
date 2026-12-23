// Sankara Browser: preferências fixas, lidas a cada abertura.

// Visual e extensão própria
user_pref("toolkit.legacyUserProfileCustomizations.stylesheets", true);
user_pref("xpinstall.signatures.required", false);       // a extensão do Sankara vem no pacote, sem a assinatura da Mozilla
user_pref("extensions.experiments.enabled", true);       // ela troca o nome e os logos por dentro
user_pref("extensions.autoDisableScopes", 14);           // liga a extensão do perfil
user_pref("extensions.startupScanScopes", 1);
user_pref("extensions.webextensions.background-delayed-startup", false); // tema sem piscar
user_pref("extensions.unifiedExtensions.button.always_visible", false);
user_pref("browser.uidensity", 0);
user_pref("browser.toolbars.bookmarks.visibility", "never");
user_pref("browser.theme.dark-private-windows", false);  // janela privativa usa o tema escolhido
user_pref("layout.css.prefers-color-scheme.content-override", 2); // sites seguem o tema
user_pref("widget.gtk.non-native-titlebar-buttons.enabled", true);
user_pref("browser.tabs.tabMinWidth", 90);
user_pref("browser.tabs.hoverPreview.showThumbnails", false);
user_pref("sidebar.revamp", true);
user_pref("sidebar.visibility", "hide-sidebar");
user_pref("sidebar.verticalTabs", false);
user_pref("sidebar.verticalTabs.dragToPinPromo.dismissed", true);
user_pref("sidebar.main.tools", "history,bookmarks");

user_pref("svg.context-properties.content.enabled", true); // colore os ícones do nosso CSS

// Abertura sem telas de boas-vindas
user_pref("browser.startup.page", 1);
user_pref("browser.startup.homepage_override.mstone", "ignore");
user_pref("startup.homepage_welcome_url", "");
user_pref("startup.homepage_override_url", "");
user_pref("browser.startup.firstrunSkipsHomepage", false);
user_pref("browser.aboutwelcome.enabled", false);
user_pref("browser.preonboarding.enabled", false);
user_pref("browser.shell.checkDefaultBrowser", false);
user_pref("browser.referrals.enabled", false);
user_pref("browser.startup.couldRestoreSession.count", 2); // sem a faixa "abas anteriores"

// Endereço: Google, histórico, favoritos e abas abertas
user_pref("browser.search.suggest.enabled", false);
user_pref("browser.urlbar.scotchBonnet.enableOverride", false);
user_pref("browser.urlbar.maxRichResults", 7);
user_pref("browser.urlbar.trimURLs", true);
user_pref("browser.urlbar.trimHttps", true);       // só esconde "https://"; "http://" continua à vista
user_pref("browser.urlbar.groupLabels.enabled", false);
user_pref("browser.urlbar.suggest.history", true);
user_pref("browser.urlbar.suggest.bookmark", true);
user_pref("browser.urlbar.suggest.openpage", true);
user_pref("browser.urlbar.suggest.searches", false);
user_pref("browser.urlbar.suggest.recentsearches", false);
user_pref("browser.urlbar.suggest.engines", false);
user_pref("browser.urlbar.suggest.topsites", false);
user_pref("browser.urlbar.suggest.quickactions", false);
user_pref("browser.urlbar.suggest.clipboard", false);
user_pref("browser.urlbar.suggest.remotetab", false);
user_pref("browser.urlbar.suggest.trending", false);
user_pref("browser.urlbar.suggest.weather", false);
user_pref("browser.urlbar.suggest.addons", false);
user_pref("browser.urlbar.suggest.mdn", false);
user_pref("browser.urlbar.suggest.yelp", false);
user_pref("browser.urlbar.suggest.yelpRealtime", false);
user_pref("browser.urlbar.suggest.amp", false);
user_pref("browser.urlbar.suggest.wikipedia", false);
user_pref("browser.urlbar.suggest.sports", false);
user_pref("browser.urlbar.suggest.importantDates", false);
user_pref("browser.urlbar.suggest.realtimeOptIn", false);
user_pref("browser.urlbar.trending.featureGate", false);
user_pref("browser.urlbar.quicksuggest.enabled", false);
user_pref("browser.urlbar.quicksuggest.online.enabled", false);
user_pref("browser.urlbar.shortcuts.bookmarks", false);
user_pref("browser.urlbar.shortcuts.tabs", false);
user_pref("browser.urlbar.shortcuts.history", false);
user_pref("browser.urlbar.shortcuts.quickactions", false);

// Recomendações, patrocinados e telemetria (o resto está nas políticas)
user_pref("browser.discovery.enabled", false);
user_pref("extensions.getAddons.showPane", false);
user_pref("extensions.htmlaboutaddons.recommendations.enabled", false);
user_pref("browser.newtabpage.activity-stream.showSponsored", false);
user_pref("browser.newtabpage.activity-stream.showSponsoredTopSites", false);
user_pref("browser.newtabpage.activity-stream.feeds.section.topstories", false);
user_pref("browser.newtabpage.activity-stream.feeds.topsites", false);
user_pref("browser.newtabpage.activity-stream.telemetry", false);
user_pref("browser.newtabpage.activity-stream.feeds.telemetry", false);
user_pref("browser.settings-redesign.promo.dismissed", true);
user_pref("browser.preferences.moreFromMozilla", false);
user_pref("browser.preferences.experimental.hidden", true);
user_pref("browser.vpn_promo.enabled", false);
user_pref("browser.promo.focus.enabled", false);
user_pref("browser.contentblocking.report.lockwise.enabled", false);
user_pref("dom.private-attribution.submission.enabled", false);
user_pref("toolkit.telemetry.unified", false);
user_pref("toolkit.telemetry.archive.enabled", false);
user_pref("browser.ping-centre.telemetry", false);

// Assistentes do motor desligados (a tradução fica: roda só no computador)
user_pref("browser.ml.chat.enabled", false);
user_pref("browser.ml.chat.menu", false);
user_pref("browser.ml.chat.page", false);
user_pref("browser.ml.chat.sidebar", false);
user_pref("browser.ml.chat.shortcuts", false);
user_pref("browser.ml.linkPreview.enabled", false);
user_pref("browser.ml.pageAssist.enabled", false);
user_pref("browser.smartwindow.enabled", false);
user_pref("browser.tabs.groups.smart.enabled", false);
user_pref("browser.tabs.groups.smart.userEnabled", false);

// Segurança e atualizações: sempre ligadas
user_pref("app.update.auto", true);
user_pref("extensions.update.enabled", true);
user_pref("dom.security.https_only_mode", true);
user_pref("browser.safebrowsing.malware.enabled", true);
user_pref("browser.safebrowsing.phishing.enabled", true);
user_pref("browser.safebrowsing.downloads.enabled", true);
user_pref("security.insecure_connection_text.enabled", true);

// Estudos, sugestões patrocinadas e conteúdo da página inicial do motor: desligados
user_pref("app.shield.optoutstudies.enabled", false);
user_pref("app.normandy.enabled", false);
user_pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.addons", false);
user_pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.features", false);
user_pref("browser.urlbar.suggest.quicksuggest.all", false);
user_pref("browser.urlbar.suggest.quicksuggest.sponsored", false);
user_pref("browser.newtabpage.activity-stream.showSearch", false);
user_pref("browser.newtabpage.activity-stream.showWeather", false);
user_pref("browser.newtabpage.activity-stream.feeds.section.highlights", false);
