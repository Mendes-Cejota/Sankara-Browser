#!/usr/bin/env python3
"""Refaz extensao/termos/ a partir dos textos de um motor instalado.

Uso: python3 atualizar-textos.py PASTA_DO_MOTOR
Só é preciso quando a Mozilla muda a versão principal do ESR. Depois, ajuste
MOTOR_CONFERIDO em extensao/api/sankara.js. Os arquivos gerados seguem a MPL-2.0.
"""
import pathlib
import re
import subprocess
import sys

MOTOR = pathlib.Path(sys.argv[1])
SAIDA = pathlib.Path(__file__).parent / "extensao" / "termos"
# Textos do motor que trazem o nome escrito direto, fora de brand.ftl
ARQUIVOS = [
    ("browser/omni.ja", "browser/appmenu.ftl"),
    ("browser/omni.ja", "browser/menubar.ftl"),
    ("browser/omni.ja", "browser/preferences/preferences.ftl"),
    ("browser/omni.ja", "browser/policies/policies-descriptions.ftl"),
    ("omni.ja", "toolkit/about/aboutAddons.ftl"),
    ("omni.ja", "toolkit/about/aboutProfiles.ftl"),
    ("omni.ja", "toolkit/about/aboutTelemetry.ftl"),
]
NOMES = {
    "pt-BR": {"monitor": "Monitor", "send": "Send", "focus": "Focus", "relay": "Relay", "screenshots": "Captura de tela",
              "translations": "Tradução", "profiler": "Analisador de desempenho", "firefox-suggest": "Sugestões do Sankara",
              "firefox-home": "Página inicial do Sankara", "firefoxview": "Visão das abas", "firefoxlabs": "Experimentos"},
    "en-US": {"monitor": "Monitor", "send": "Send", "focus": "Focus", "relay": "Relay", "screenshots": "Screenshots",
              "translations": "Translations", "profiler": "Profiler", "firefox-suggest": "Sankara Suggest",
              "firefox-home": "Sankara Home", "firefoxview": "Tab overview", "firefoxlabs": "Labs"},
}
# Frases em que só trocar o nome ficaria errado
FRASES = {
    "browser/appmenu.ftl": [(".label = Obter ajuda", ".label = Ajuda do Sankara")],
    "browser/menubar.ftl": [(".label = Obter ajuda", ".label = Ajuda do Sankara")],
    "browser/preferences/preferences.ftl": [
        ("sync-mobile-promo = Instale o Sankara", "sync-mobile-promo = Instale o navegador da Mozilla"),
        ("Seu navegador está sendo gerenciado pela sua organização.", "Algumas opções já vêm definidas pelo Sankara. Veja quais."),
        ("Suporte { -brand-short-name }", "Ajuda do Sankara"),
        (".label = Suporte do { -brand-short-name }", ".label = Ajuda do Sankara"),
        ("Resolva problemas ou compartilhe ideias com a comunidade.", "Atalhos, temas, vídeo em janela pequena e bloqueador."),
        ("support-get-help =\n    .label = Obtenha ajuda", "support-get-help =\n    .label = Abrir a ajuda"),
        ("    .label = Gerenciar temas do { -brand-short-name }", "    .label = Escolher um tema"),
        ("update-application-version = Versão { $version }", "update-application-version = Motor: versão { $version }"),
    ],
    "toolkit/about/aboutAddons.ftl": [
        ("O Sankara só recomenda extensões", "A Mozilla só recomenda extensões"),
        ("com o Sankara Color.", "com o Color, da Mozilla."),
    ],
    "toolkit/about/aboutTelemetry.ftl": [("do Sankara</a>", "do motor</a>")],
}


def ler(ja, nome):
    # O unzip aceita o formato otimizado do omni.ja; o zipfile do Python, não
    r = subprocess.run(["unzip", "-p", MOTOR / ja, nome], capture_output=True)
    assert r.stdout, f"{nome} não existe em {ja}"
    return r.stdout.decode()


def gravar(idioma, nome, texto):
    alvo = SAIDA / idioma / nome
    alvo.parent.mkdir(parents=True, exist_ok=True)
    alvo.write_text(texto)
    print(alvo.relative_to(SAIDA))


for idioma, nomes in NOMES.items():
    marcas = ler("omni.ja", f"localization/{idioma}/toolkit/branding/brandings.ftl")
    for chave, valor in nomes.items():
        marcas, n = re.subn(rf"^(-{chave}-brand-name = ).*$", rf"\g<1>{valor}", marcas, flags=re.M)
        assert n == 1, chave
    assert "Firefox" not in marcas, "nome novo em brandings.ftl"
    gravar(idioma, "toolkit/branding/brandings.ftl", marcas)

for ja, nome in ARQUIVOS:
    linhas = ler(ja, f"localization/pt-BR/{nome}").split("\n")
    # Troca só no texto: o que vem antes do primeiro "=" é o identificador
    for i, linha in enumerate(linhas):
        chave, igual, texto = linha.partition("=")
        if igual and not linha.startswith("#"):
            linhas[i] = chave + igual + re.sub(r"(?:Mozilla )?Firefox", "Sankara", texto)
        elif not igual:
            linhas[i] = re.sub(r"(?:Mozilla )?Firefox", "Sankara", linha)
    texto = "\n".join(linhas)
    for de, para in FRASES.get(nome, []):
        assert de in texto, de
        texto = texto.replace(de, para)
    texto = re.sub(r"(chatbot à mão enquanto navega\.) Escolha [^\n]*", r"\1 Escolha o seu preferido.", texto)
    gravar("pt-BR", nome, texto)
