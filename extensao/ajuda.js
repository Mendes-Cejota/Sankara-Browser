browser.storage.local.get("tema").then(({ tema }) => pintar(tema));
browser.storage.onChanged.addListener((m) => m.tema && pintar(m.tema.newValue));
