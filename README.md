<div align="center">

<img src="arte/sankara.svg" width="150" alt="Baobá dourado, o ícone do Sankara">

# Sankara Browser

**Navegador para Linux com o visual do Safari, 169 temas e o motor do Firefox ESR.**

<a href="https://github.com/Mendes-Cejota/Sankara-Browser/releases/latest"><img src="imagens/baixar.svg" width="300" alt="Baixar o Sankara 1.1"></a>

Grátis, em português e de código aberto.

[Instalar](#-instalar) · [Atualizar](#-atualizar) · [Temas](#-temas) · [Perguntas](#-perguntas-frequentes) · [Novidades](NOVIDADES.md)

<img src="imagens/inicio.png" alt="Nova aba do Sankara, com o baobá">

</div>

## ✨ Destaques

- 🍃 **Barra limpa.** O endereço fica no centro e as abas na linha de baixo.
- 🎨 **169 temas.** Clique na paleta e a cor muda na hora.
- 💬 **Redes sociais ao lado.** Instagram, TikTok, X, Reddit e WhatsApp sem sair da página. Só aparece se você quiser.
- 🌐 **Tradutor na barra.** A tradução é feita no seu computador.
- ⭐ **Favoritos com um clique.** A estrela está sempre à vista.
- 🎵 **Que música é essa?** Clique na nota musical e descubra o que está tocando na aba.
- ⬇️ **Baixar vídeos** dos sites compatíveis. Baixe só o que você tem direito de baixar.
- 📺 **Vídeo em janela pequena.** Troque de aba e continue assistindo.
- 🛡️ **Bloqueador de anúncios** já instalado: uBlock Origin.
- 🌙 **Páginas escuras** já instaladas: Dark Reader.
- 🔔 **Avisos de atualização.** No AppImage, o Sankara se atualiza com um clique.

## 📸 Galeria

<table>
<tr>
<td width="50%"><img src="imagens/redes.png" alt="Reddit aberto ao lado de uma página"><br><b>Redes sociais ao lado</b></td>
<td width="50%"><img src="imagens/traduzir.png" alt="Página em inglês traduzida para o português"><br><b>Páginas traduzidas</b></td>
</tr>
<tr>
<td><img src="imagens/favoritos.png" alt="Estrela dourada com o painel de favoritos"><br><b>Favoritos na estrela</b></td>
<td><img src="imagens/atualizacao.png" alt="Aviso de versão nova"><br><b>Aviso de versão nova</b> (exemplo)</td>
</tr>
<tr>
<td><img src="imagens/padrao.png" alt="Pergunta do navegador padrão"><br><b>Navegador padrão com um clique</b></td>
<td><img src="imagens/video.png" alt="Pergunta sobre o vídeo em janela pequena"><br><b>Vídeo em janela pequena</b></td>
</tr>
<tr>
<td><img src="imagens/pagina-escura.png" alt="Wikipédia com fundo escuro"><br><b>Páginas escuras</b></td>
<td align="center"><img src="imagens/sobre.png" width="88%" alt="Janela Sobre o Sankara"><br><b>Sobre o Sankara</b></td>
</tr>
</table>

## 📦 Instalar

Baixe o arquivo do seu sistema na [página da versão mais nova](https://github.com/Mendes-Cejota/Sankara-Browser/releases/latest). Na primeira abertura, o Sankara baixa o motor direto da Mozilla e mostra o progresso.

### Qualquer Linux de 64 bits: AppImage

1. Baixe o `Sankara-Browser-1.1-x86_64.AppImage`.
2. Clique nele com o botão direito, abra as propriedades e permita executar como programa.
3. Dê dois cliques.

Pelo terminal: `chmod +x Sankara-Browser-1.1-x86_64.AppImage && ./Sankara-Browser-1.1-x86_64.AppImage`

### Debian, Ubuntu e Mint: .deb

```sh
sudo apt install ./sankara-browser_1.1_amd64.deb
```

### Fedora: .rpm

```sh
sudo dnf install ./sankara-browser-1.1-1.x86_64.rpm
```

### openSUSE: .rpm

```sh
sudo zypper install --allow-unsigned-rpm ./sankara-browser-1.1-1.x86_64.rpm
```

Para conferir o que você baixou: `sha256sum -c SHA256SUMS.txt --ignore-missing`

> O AppImage foi testado no Solus com Hyprland. O `.deb` e o `.rpm` tiveram o conteúdo conferido, mas ainda não foram testados instalados.

## 🔄 Atualizar

**Da 1.0 para a 1.1:** baixe a 1.1 uma vez, manualmente. Seus favoritos, senhas e histórico continuam.

- **AppImage:** feche o Sankara, abra o arquivo novo e apague o antigo.
- **.deb e .rpm:** feche o Sankara e instale o novo por cima.

**Daqui para a frente:** o Sankara avisa quando houver versão nova. No AppImage, clique em **Atualizar** e depois em **Reabrir agora**: suas abas voltam. No `.deb` e no `.rpm`, o aviso abre a página para baixar.

O motor se atualiza sozinho, direto da Mozilla.

## 🎨 Temas

| Família | Temas |
|---|---|
| 🌳 Sankara | 9, inspirados na África: Savana, Laterita, Baobá, Volta, Índigo, Hibisco e outros |
| 🧭 Safari | 16, claros e escuros |
| 🐱 Catppuccin | 56, em Latte, Frappé, Macchiato e Mocha |
| 🌈 Colloid | 88, com Preto, Nord, Dracula, Gruvbox e Everforest |

<img src="imagens/temas.png" alt="Savana, Safari escuro, Safari claro e os quatro Catppuccin">

## ❓ Perguntas frequentes

<details>
<summary><b>O Sankara é seguro?</b></summary>

O motor é o Firefox ESR oficial, baixado e atualizado direto pela Mozilla. A extensão que dá o visual do Sankara não é assinada pela Mozilla. Por isso, a exigência de assinatura fica desligada: instale só extensões em que você confia.
</details>

<details>
<summary><b>Ele é da Mozilla, da Apple ou das redes sociais?</b></summary>

Não. É um projeto independente. Firefox, Safari, Instagram, TikTok, X, Reddit e WhatsApp são marcas de suas empresas, e o Sankara não tem ligação com elas.
</details>

<details>
<summary><b>O Sankara lê minhas mensagens das redes sociais?</b></summary>

Não. O painel abre os sites oficiais, com o mesmo login das abas.
</details>

<details>
<summary><b>Netflix, Prime Video e Disney+ funcionam?</b></summary>

Na primeira vez, aparece um aviso no alto da página. Clique em **Ativar DRM** e espere um minuto. No Linux, alguns serviços podem limitar a qualidade da imagem.
</details>

<details>
<summary><b>Posso remover as extensões?</b></summary>

As de música e de vídeo, sim: menu, **Extensões**. Elas não voltam sozinhas. O uBlock Origin e o Dark Reader fazem parte do Sankara, mas podem ser desligados em cada site.
</details>

<details>
<summary><b>Onde ficam meus dados? Como apago tudo?</b></summary>

Em `~/.local/share/sankara-browser/`. Para apagar tudo, inclusive favoritos e senhas, use `sankara-browser --limpar` ou abra o AppImage com `--limpar`.
</details>

<details>
<summary><b>Os botões da janela aparecem repetidos ou somem?</b></summary>

O Sankara detecta sozinho. Para forçar, abra com `SANKARA_BOTOES=sim` ou `SANKARA_BOTOES=nao`.
</details>

<details>
<summary><b>Onde encontro ajuda?</b></summary>

Dentro do navegador, aperte `F1`. Achou um problema? [Abra uma issue](https://github.com/Mendes-Cejota/Sankara-Browser/issues) contando o que clicou e o que apareceu.
</details>

## 🔧 Como construir

<details>
<summary>Para quem quer montar os pacotes a partir do código</summary>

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
| `extensao/` | Nome, logos, temas, nova aba, ajuda, redes sociais e avisos |
| `perfil/` | Preferências iniciais e a forma da interface |
| `lancador/` | Baixa o motor, abre o navegador e atualiza o AppImage |
| `politicas.json` | Opções que já vêm definidas |
| `arte/` | Logos e temas |
| `pacotes/` | Atalho e receita do `.deb` e do `.rpm` |

Quando o Firefox ESR mudar de versão principal, rode `./atualizar-textos.py PASTA_DO_MOTOR` e ajuste `MOTOR_CONFERIDO` em `extensao/api/sankara.js`.

O código usa a licença [GPL-3.0](LICENSE).
</details>

## 💛 Créditos

<div align="center">

**Criado por [Mendes](https://github.com/Mendes-Cejota)**

🌳 Em homenagem a **Thomas Sankara** (1949–1987)

Presidente que deu a Burkina Faso o nome que o país tem hoje: a terra das pessoas íntegras.

</div>

<br>

<sub>Licenças dos componentes de terceiros: [CREDITOS.md](CREDITOS.md)</sub>
