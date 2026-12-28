#!/usr/bin/env bash
set -euo pipefail

extension_id='veyra-dots@materialyzen'
script_dir="$(cd -- "$(dirname -- "$0")" && pwd)"
data_dir="$HOME/.local/share"
xdg_data_home="$(printenv XDG_DATA_HOME 2>/dev/null || true)"
if [ -n "$xdg_data_home" ]; then
  data_dir="$xdg_data_home"
fi
destination="$data_dir/gnome-shell/extensions/$extension_id"

if ! command -v gnome-extensions >/dev/null 2>&1; then
  echo 'No se encontró gnome-extensions; instala GNOME Shell Extensions.' >&2
  exit 127
fi
if ! command -v glib-compile-schemas >/dev/null 2>&1; then
  echo 'No se encontró glib-compile-schemas.' >&2
  exit 127
fi

mkdir -p "$destination"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete "$script_dir/" "$destination/"
else
  cp -R "$script_dir/." "$destination/"
fi
find "$destination" -type d -exec chmod 755 {} +
find "$destination" -type f -exec chmod 644 {} +
glib-compile-schemas "$destination/schemas"

if gnome-extensions enable "$extension_id"; then
  echo 'Veyra-Dots Widgets quedó instalado y habilitado.'
else
  echo 'Los archivos quedaron instalados. GNOME aún no registró esta extensión nueva.' >&2
  echo 'En Xorg, reinicia Shell con Alt+F2, escribe r y presiona Enter; después ejecuta:' >&2
  echo "  gnome-extensions enable $extension_id" >&2
  exit 2
fi
