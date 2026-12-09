#!/bin/sh
# Reconstruit src/vendor/three.module.min.js (guide de renfo 3D) depuis le paquet npm officiel.
# Three.js r187 ne fournit plus de fichier minifié unique (three.module.js importe three.core.js) :
# on regroupe et on minifie avec esbuild, sans rien modifier au code de la bibliothèque.
# Usage : sh scripts/vendor_three.sh   (Node et npm requis ; réseau vers le registre npm)
# Après un changement de ce fichier : changer VENDOR dans src/sw.js (cache hors connexion).
set -e
VERSION_THREE=0.187.0
VERSION_ESBUILD=0.25.12
DEPOT=$(cd "$(dirname "$0")/.." && pwd)
TMP=$(mktemp -d)
cd "$TMP"
npm pack --silent three@$VERSION_THREE >/dev/null
tar xzf three-$VERSION_THREE.tgz
npm i --no-save --silent esbuild@$VERSION_ESBUILD >/dev/null
npx esbuild package/build/three.module.js --bundle --minify --format=esm --legal-comments=eof \
  --outfile="$DEPOT/src/vendor/three.module.min.js"
cp package/LICENSE "$DEPOT/src/vendor/three-LICENSE.txt"
rm -rf "$TMP"
