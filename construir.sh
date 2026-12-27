#!/usr/bin/env bash
# Monta os pacotes do Sankara Browser em saida/.
#   ./construir.sh            só o AppImage
#   ./construir.sh --tudo     AppImage, .deb, .rpm e SHA256SUMS.txt
# Precisa de magick, zip e, em ferramentas/, do appimagetool e do nfpm (veja o README).
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
export VERSAO; VERSAO="$(tr -d ' \n' < VERSAO)"
export SOURCE_DATE_EPOCH="${SOURCE_DATE_EPOCH:-$(date +%s)}" LC_ALL=C.UTF-8
O="$PWD/montagem"; rm -rf "$O"; mkdir -p "$O/ext" "$O/app" saida

# ── Extensão, com temas e desenhos vindos de arte/ ────────────────
cp -r extensao/. "$O/ext/"; rm "$O"/ext/*.modelo.*
for t in 48 128; do
    src=arte/sankara.svg; (( t <= 48 )) && src=arte/sankara-pequeno.svg
    magick -background none -density 200 "$src" -resize ${t}x$t -strip "$O/ext/icones/sankara-$t.png"
done
python3 -I - "$O/ext" "$VERSAO" <<'PY'
import json, pathlib, sys
ext, arte, fonte = pathlib.Path(sys.argv[1]), pathlib.Path("arte"), pathlib.Path("extensao")
d = json.loads((arte / "temas.json").read_text())
campos = {"id", "nome", "claro", "janela", "campo", "aba", "pagina", "texto", "texto2", "destaque", "sobre", "arte", "familia", "cor"}
assert len({t["id"] for t in d["temas"]}) == len(d["temas"]) == 169 and d["temas"][0]["id"] == "savana"
assert all(campos <= t.keys() and t["familia"] in d["familias"] for t in d["temas"])
j = lambda v: json.dumps(v, ensure_ascii=False)
(ext / "temas.js").write_text((fonte / "temas.modelo.js").read_text()
    .replace("@FAMILIAS@", j(d["familias"])).replace("@MIGRAR@", j(d["migrar"])).replace("@TEMAS@", "[\n" + ",\n".join(map(j, d["temas"])) + "\n]"))
h = (fonte / "novaaba.modelo.html").read_text()
(ext / "novaaba.html").write_text(h.replace("@ANEL@", (arte / "fundo-anel.svg").read_text()).replace("@ARVORE@", (arte / "fundo-arvore.svg").read_text()))
m = json.loads((ext / "manifest.json").read_text()); assert m["version"] == sys.argv[2]
json.loads(pathlib.Path("politicas.json").read_text())
PY
( cd "$O/ext" && find . -type f | LC_ALL=C sort | zip -qX "$O/app/sankara.xpi" -@ )

# ── Conteúdo comum aos três pacotes (o motor não vai dentro) ──────
cp lancador/sankara-browser lancador/janela.py politicas.json pacotes/sankara-browser.desktop "$O/app/"
echo "$VERSAO" > "$O/app/numero"
cp -r perfil "$O/app/perfil"
magick -background none -density 200 arte/sankara.svg -resize 256x256 -strip "$O/icone.png"
cp "$O/icone.png" "$O/app/sankara.png"
# Muda sempre que o conteúdo muda; é o que faz o lançador atualizar o visual
( cd "$O/app" && find . -type f ! -name sankara.xpi -print0 | sort -z | xargs -0 sha256sum
  cd "$O/ext" && find . -type f -print0 | sort -z | xargs -0 sha256sum ) | sha256sum | cut -c1-12 > "$O/versao"
mv "$O/versao" "$O/app/versao"
find "$O/app" -type f -exec chmod 644 {} +; find "$O/app" -type d -exec chmod 755 {} +; chmod 755 "$O/app/sankara-browser"

# ── AppImage ──────────────────────────────────────────────────────
A="$O/AppDir"; mkdir -p "$A/usr/lib" "$A/usr/share/icons/hicolor/256x256/apps" "$A/usr/share/doc/sankara-browser"
cp -r "$O/app" "$A/usr/lib/sankara-browser"
ln -s usr/lib/sankara-browser/sankara-browser "$A/AppRun"
cp pacotes/sankara-browser.desktop "$A/"
echo "X-AppImage-Version=$VERSAO" > "$O/linha"; sed -i "/^StartupWMClass/r $O/linha" "$A/sankara-browser.desktop"
cp "$O/icone.png" "$A/sankara-browser.png"; ln -s sankara-browser.png "$A/.DirIcon"
cp "$O/icone.png" "$A/usr/share/icons/hicolor/256x256/apps/sankara-browser.png"
cp LICENSE CREDITOS.md arte/LICENCA-Colloid.txt "$A/usr/share/doc/sankara-browser/"
S="saida/Sankara-Browser-$VERSAO-x86_64.AppImage"
N="$O/novo.AppImage" # o arquivo final pode estar aberto: troca de uma vez só
( cd ferramentas && echo "$(tr -d ' \n' < runtime-x86_64.sha256)  runtime-x86_64" | sha256sum -c --quiet )
ARCH=x86_64 ferramentas/appimagetool-x86_64.AppImage --no-appstream --runtime-file ferramentas/runtime-x86_64 "$A" "$N" > "$O/appimagetool.log" 2>&1 || { cat "$O/appimagetool.log"; exit 1; }
mv -f "$N" "$S"
echo "Pronto: $S ($(du -h "$S" | cut -f1), conteúdo $(cat "$O/app/versao"))"
[[ "${1:-}" == --tudo ]] || exit 0

# ── .deb e .rpm ───────────────────────────────────────────────────
export EMAIL_PUBLICO="${EMAIL_PUBLICO:-Mendes-Cejota@users.noreply.github.com}"
N=ferramentas/nfpm-dir/nfpm
$N package -f pacotes/nfpm.yaml -p deb -t "saida/sankara-browser_${VERSAO}_amd64.deb"
$N package -f pacotes/nfpm.yaml -p rpm -t "saida/sankara-browser-${VERSAO}-1.x86_64.rpm"
( cd saida && sha256sum "Sankara-Browser-$VERSAO-x86_64.AppImage" "sankara-browser_${VERSAO}_amd64.deb" "sankara-browser-${VERSAO}-1.x86_64.rpm" > SHA256SUMS.txt && cat SHA256SUMS.txt )
