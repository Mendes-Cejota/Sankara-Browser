# Sankara Browser

Navegador para Linux com o visual do Safari, temas africanos e o motor do Firefox ESR.
O nome homenageia Thomas Sankara (1949–1987).

![Nova aba do Sankara, com o baobá](imagens/inicio.png)

## O que ele traz

- **Visual de Safari**: endereço no centro, abas na linha de baixo, um só conjunto de botões da janela.
- **113 temas**: 9 do Sankara e 104 baseados no Colloid, claros e escuros. A troca é na hora e fica salva.
- **Vídeo em janela pequena**: ao trocar de aba com um vídeo tocando, o Sankara pergunta se você quer continuar vendo. Dá para escolher Sempre ou Nunca.
- **Bloqueador**: uBlock Origin já instalado.
- **Páginas escuras**: Dark Reader já instalado, com o botão da lua para desligar em cada site (`Alt+Shift+A`).
- **Atualizações automáticas**: o motor recebe as correções de segurança direto da Mozilla.

| Temas | Páginas escuras |
|---|---|
| ![Painel de temas](imagens/temas.png) | ![Wikipédia escura](imagens/pagina-escura.png) |

| Configurações | Vídeo em janela pequena |
|---|---|
| ![Configurações](imagens/configuracoes.png) | ![Pergunta sobre o vídeo](imagens/video.png) |

![Sobre o Sankara](imagens/sobre.png)

## Instalar

Baixe na página de [versões](https://github.com/Mendes-Cejota/Sankara-Browser/releases/latest):

| Sistema | Arquivo | Como instalar |
|---|---|---|
| Qualquer Linux de 64 bits | `Sankara-Browser-1.0-x86_64.AppImage` | `chmod +x` no arquivo e abra |
| Debian, Ubuntu e derivados | `sankara-browser_1.0_amd64.deb` | `sudo apt install ./sankara-browser_1.0_amd64.deb` |
| Fedora | `sankara-browser-1.0-1.x86_64.rpm` | `sudo dnf install ./sankara-browser-1.0-1.x86_64.rpm` |
| openSUSE | `sankara-browser-1.0-1.x86_64.rpm` | `sudo zypper install --allow-unsigned-rpm ./sankara-browser-1.0-1.x86_64.rpm` |

Para conferir os arquivos baixados: `sha256sum -c SHA256SUMS.txt --ignore-missing`.

Na primeira abertura, o Sankara baixa o Firefox ESR oficial da Mozilla, confere a integridade e mostra o
progresso. O motor não vai dentro dos pacotes.

O AppImage foi testado no Solus com Hyprland. O `.deb` e o `.rpm` tiveram o conteúdo conferido, mas ainda não
foram testados instalados.

## Bom saber

- Os dados ficam em `~/.local/share/sankara-browser/`. Para apagar tudo: `sankara-browser --limpar` (ou o AppImage com `--limpar`).
- A extensão do Sankara não é assinada pela Mozilla. Por isso a exigência de assinatura de extensões fica
  desligada: instale só extensões de fontes em que você confia. O aviso continua à vista em Extensões.
- Os botões da janela são detectados sozinhos. Para forçar: `SANKARA_BOTOES=sim` ou `SANKARA_BOTOES=nao`.
- Por fora, os sites veem o Firefox: o identificador do navegador não é alterado.

## Montar a partir do código

Precisa de `bash`, `python3`, `zip` e ImageMagick. Coloque em `ferramentas/`:

- `appimagetool-x86_64.AppImage`, do [appimagetool](https://github.com/AppImage/appimagetool/releases);
- `runtime-x86_64` e `runtime-x86_64.sha256`, do [type2-runtime](https://github.com/AppImage/type2-runtime/releases) (o segundo contém só o SHA-256 do primeiro);
- `nfpm-dir/nfpm`, do [nfpm](https://github.com/goreleaser/nfpm/releases).

```sh
./construir.sh          # só o AppImage
./construir.sh --tudo   # AppImage, .deb, .rpm e SHA256SUMS.txt, em saida/
```

| Pasta | Conteúdo |
|---|---|
| `extensao/` | Nome, logos, temas, nova aba, ajuda e vídeo em janela pequena |
| `perfil/` | Preferências iniciais e a forma da interface |
| `lancador/` | Baixa o motor e abre o navegador |
| `politicas.json` | Opções que já vêm definidas |
| `arte/` | Logos e temas |
| `pacotes/` | Atalho e receita do `.deb` e do `.rpm` |

Quando o Firefox ESR mudar de versão principal, rode `./atualizar-textos.py PASTA_DO_MOTOR` e ajuste
`MOTOR_CONFERIDO` em `extensao/api/sankara.js`.

## Licença e créditos

Feito por [Mendes](https://github.com/Mendes-Cejota). Código sob a [GPL-3.0](LICENSE); os textos em
`extensao/termos/` seguem a MPL-2.0. Veja os [créditos de terceiros](CREDITOS.md): Mozilla Firefox, Colloid,
uBlock Origin e Dark Reader.

Firefox é marca da Mozilla Foundation. Este é um projeto independente, sem vínculo com a Mozilla.
