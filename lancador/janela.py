"""Janelas do lançador: progresso, erro e confirmação."""
import sys
import gi
gi.require_version("Gtk", "3.0")
gi.require_version("GdkPixbuf", "2.0")
from gi.repository import GdkPixbuf, GLib, Gtk

NOME = "Sankara Browser"
GLib.set_prgname("sankara-browser")
Gtk.Settings.get_default().set_property("gtk-application-prefer-dark-theme", True)


def dialogo(tipo, botoes, texto):
    d = Gtk.MessageDialog(message_type=tipo, buttons=botoes, text=NOME)
    d.set_title(NOME)
    d.format_secondary_text(texto)
    r = d.run()
    d.destroy()
    return r


def progresso(icone):
    j = Gtk.Window(title=NOME, resizable=False, default_width=440)
    j.set_position(Gtk.WindowPosition.CENTER)
    caixa = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=14, margin=28)
    caixa.add(Gtk.Image.new_from_pixbuf(GdkPixbuf.Pixbuf.new_from_file_at_size(icone, 96, 96)))
    titulo = Gtk.Label()
    titulo.set_markup("<big><b>Preparando o Sankara</b></big>")
    texto = Gtk.Label(wrap=True, max_width_chars=48, justify=Gtk.Justification.CENTER, label=(
        "O motor do navegador, o Firefox ESR oficial, está sendo baixado direto da Mozilla. "
        "Isso só acontece uma vez."))
    barra = Gtk.ProgressBar(show_text=True)
    estado = Gtk.Label(label="Baixando…")
    for w in (titulo, texto, barra, estado):
        caixa.add(w)
    j.add(caixa)
    # Fechar a janela cancela: o lançador percebe e avisa
    j.connect("destroy", Gtk.main_quit)
    j.show_all()

    def ler(canal, _cond):
        linha = canal.readline()
        if not linha:
            Gtk.main_quit()
            return False
        linha = linha.strip()
        if linha.startswith("#"):
            estado.set_text(linha[1:].strip())
        elif linha.isdigit():
            barra.set_fraction(min(int(linha), 100) / 100)
            barra.set_text(f"{linha}%")
        return True

    GLib.io_add_watch(sys.stdin, GLib.PRIORITY_DEFAULT, GLib.IO_IN | GLib.IO_HUP, ler)
    Gtk.main()


modo, valor = sys.argv[1], sys.argv[2]
if modo == "progresso":
    progresso(valor)
elif modo == "erro":
    dialogo(Gtk.MessageType.ERROR, Gtk.ButtonsType.CLOSE, valor)
else:
    r = dialogo(Gtk.MessageType.QUESTION, Gtk.ButtonsType.YES_NO, valor)
    sys.exit(0 if r == Gtk.ResponseType.YES else 1)
