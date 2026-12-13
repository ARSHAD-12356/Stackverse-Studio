#!/usr/bin/env bash
# 71Three rebuild - /latest-work CODE files (CSS, JS, 3D scene modules, 3D font JSONs, webfonts).
# Images/videos for this page were already downloaded by download-all-pages-assets.sh.
# Saves under the same paths as the live site. Run from project root:  bash download-latest-work-code.sh
cd "$(dirname "$0")"; ok=0; fail=0
dl() { local p="$1"; local out="assets/$p"; mkdir -p "$(dirname "$out")"; [ -s "$out" ] && { echo "SKIP $out"; return; }
  local url="https://71three.com/assets/${p// /%20}"
  if curl -L --fail -s -o "$out" "$url"; then echo "OK   $out"; ok=$((ok+1)); else echo "FAIL $url"; fail=$((fail+1)); rm -f "$out"; fi; }

# --- page CSS / JS / 3D scene ---
dl "css/portfolio/bootstrap.min.css"
dl "css/aos.css"
dl "css/style-home.css"
dl "css/responsive.css"
dl "css/portfolio/style.css"
dl "fonts/p/fonts.css"
dl "css/portfolio/responsive.css"
dl "css/portfolio/slick.css"
dl "css/portfolio/aos.css"
dl "css/content3d.css"
dl "js/portfolio/jquery-3.6.3.min.js"
dl "js/portfolio/bootstrap.bundle.min.js"
dl "js/portfolio/slick.min.js"
dl "js/portfolio/aos.js"
dl "js/portfolio/gsap.min.js"
dl "js/portfolio/ScrollTrigger.min.js"
dl "js/portfolio/ScrollToPlugin.min.js"
dl "js/portfolio/ofi.min.js"
dl "js/portfolio/script.js"
dl "js/sliced.js"
dl "js/Scene/script.js"
dl "js/Scene/helpers.js"
dl "js/Scene/customScrollTrigger.js"
dl "js/Scene/Libs/three.js"
dl "js/Scene/Libs/FontLoader.js"
dl "js/Scene/Libs/SVGLoader.js"
dl "js/Scene/Libs/TextGeometry.js"
dl "fonts/p/Maison Neue Light_Regular.json"
dl "fonts/p/MaisonNeueBold_Bold.json"

# --- webfonts used by these stylesheets (71Three licence - use only for 71Three) ---
dl "fonts/p/MaisonNeueMedium.woff2"
dl "fonts/p/MaisonNeueMedium.woff"
dl "fonts/p/MaisonNeueBold.woff2"
dl "fonts/p/MaisonNeueBold.woff"
dl "fonts/p/maisonneuebook.woff2"
dl "fonts/p/maisonneuebook.woff"
dl "fonts/p/NeueMontrealRegular.woff2"
dl "fonts/p/NeueMontrealRegular.woff"
dl "fonts/maison/MaisonNeue-Bold.woff2"
dl "fonts/maison/MaisonNeue-Bold.woff"
dl "fonts/maison/MaisonNeue-Book.woff2"
dl "fonts/maison/MaisonNeue-Book.woff"
dl "fonts/maison/MaisonNeue-Demi.woff2"
dl "fonts/maison/MaisonNeue-Demi.woff"
dl "fonts/maison/MaisonNeue-Medium.woff2"
dl "fonts/maison/MaisonNeue-Medium.woff"
dl "fonts/maisoneue/MaisonNeue-Book.woff2"
dl "fonts/maisoneue/MaisonNeue-Book.woff"

echo "----"; echo "Downloaded: $ok   Failed: $fail"
