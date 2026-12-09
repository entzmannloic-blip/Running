#!/bin/sh
# Reconstruit src/vendor/three.module.min.js (guide de renfo 3D) depuis le paquet npm officiel.
# Three.js r187 ne fournit plus de fichier minifié unique (three.module.js importe three.core.js) :
# on regroupe et on minifie avec esbuild, sans rien modifier au code de la bibliothèque, en ne gardant
# que les classes dont le module RF (src/app.js) se sert : ajouter un nom ici si RF en utilise un nouveau
# (grep -o 'T3\?\.[A-Z][A-Za-z0-9]*' src/app.js).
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
NOMS="Box3 BoxGeometry BufferAttribute BufferGeometry CapsuleGeometry Color ConeGeometry CylinderGeometry DirectionalLight Group HemisphereLight LatheGeometry Line LineBasicMaterial Matrix4 Mesh MeshBasicMaterial MeshStandardMaterial NeutralToneMapping PCFShadowMap PerspectiveCamera PlaneGeometry Quaternion Scene ShadowMaterial SphereGeometry Vector2 Vector3 WebGLRenderer"
echo "export { $(echo $NOMS | sed 's/ /, /g') } from './package/build/three.module.js';" > entree.js
npx esbuild entree.js --bundle --minify --format=esm --legal-comments=eof \
  --outfile="$DEPOT/src/vendor/three.module.min.js"
cp package/LICENSE "$DEPOT/src/vendor/three-LICENSE.txt"
rm -rf "$TMP"
