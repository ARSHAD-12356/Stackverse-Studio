#!/usr/bin/env bash
# 71Three rebuild - assets for: design-development, digital-marketing-services,
# latest-work, about, contact (+ homepage desktop hero video). Site logo excluded.
# Saves files under the SAME paths as the live site (assets/images/..., assets/videos/...),
# CDN videos go to assets/cdn/. Run from your project root:  bash download-all-pages-assets.sh
cd "$(dirname "$0")"
ok=0; fail=0
dl() { local out="$1" url="$2"; mkdir -p "$(dirname "$out")"; [ -s "$out" ] && { echo "SKIP $out"; return; }
  if curl -L --fail -s -o "$out" "$url"; then echo "OK   $out"; ok=$((ok+1)); else echo "FAIL $url"; fail=$((fail+1)); rm -f "$out"; fi; }
S="https://71three.com"

# ===== DESIGN & DEVELOPMENT =====
dl "assets/images/71three_og.jpg" "$S/assets/images/71three_og.jpg"
dl "assets/images/dd-3d-particles/copy.png" "$S/assets/images/dd-3d-particles/copy.png"
dl "assets/images/dd-3d-particles/design.png" "$S/assets/images/dd-3d-particles/design.png"
dl "assets/images/dd-3d-particles/development.png" "$S/assets/images/dd-3d-particles/development.png"
dl "assets/images/dd-3d-particles/strategy.png" "$S/assets/images/dd-3d-particles/strategy.png"
dl "assets/images/insta-icon.png" "$S/assets/images/insta-icon.png"
for i in $(seq -w 1 48); do dl "assets/images/new-dd-banner/tile_$i.webp" "$S/assets/images/new-dd-banner/tile_$i.webp"; done
dl "assets/images/zara-screen.png" "$S/assets/images/zara-screen.png"
dl "assets/videos/just-falafel.mp4" "$S/assets/videos/just-falafel.mp4"
dl "assets/videos/zara-video.mp4" "$S/assets/videos/zara-video.mp4"
dl "assets/cdn/ddtile15.mp4" "https://71three.sfo3.cdn.digitaloceanspaces.com/ddtile15.mp4"
dl "assets/cdn/ddzara.mp4" "https://71three.sfo3.cdn.digitaloceanspaces.com/ddzara.mp4"

# ===== DIGITAL MARKETING =====
dl "assets/images/falafel-logo.svg" "$S/assets/images/falafel-logo.svg"
dl "assets/images/marketing-2026/zara-stats.webp" "$S/assets/images/marketing-2026/zara-stats.webp"
dl "assets/images/zaraled-logo.svg" "$S/assets/images/zaraled-logo.svg"
dl "assets/cdn/7marketing1d.mp4" "https://71three.sfo3.cdn.digitaloceanspaces.com/7marketing1d.mp4"
dl "assets/cdn/7marketing1m.mp4" "https://71three.sfo3.cdn.digitaloceanspaces.com/7marketing1m.mp4"
dl "assets/cdn/7marketing2.mp4" "https://71three.sfo3.cdn.digitaloceanspaces.com/7marketing2.mp4"

# ===== LATEST WORK =====
dl "assets/images/3DImages/background.webp" "$S/assets/images/3DImages/background.webp"
dl "assets/images/3DImages/Background-logo.svg" "$S/assets/images/3DImages/Background-logo.svg"
dl "assets/images/3DImages/Space1.webp" "$S/assets/images/3DImages/Space1.webp"
dl "assets/images/3DImages/award.png" "$S/assets/images/3DImages/award.png"
dl "assets/images/3DImages/boy.webp" "$S/assets/images/3DImages/boy.webp"
dl "assets/images/3DImages/boy2.png" "$S/assets/images/3DImages/boy2.png"
dl "assets/images/3DImages/car.webp" "$S/assets/images/3DImages/car.webp"
dl "assets/images/3DImages/circle.svg" "$S/assets/images/3DImages/circle.svg"
dl "assets/images/3DImages/girl.webp" "$S/assets/images/3DImages/girl.webp"
dl "assets/images/3DImages/girl2.png" "$S/assets/images/3DImages/girl2.png"
dl "assets/images/3DImages/man.webp" "$S/assets/images/3DImages/man.webp"
dl "assets/images/3DImages/men-on-chair.png" "$S/assets/images/3DImages/men-on-chair.png"
dl "assets/images/3DImages/mobile1.png" "$S/assets/images/3DImages/mobile1.png"
dl "assets/images/3DImages/mobile2.png" "$S/assets/images/3DImages/mobile2.png"
dl "assets/images/3DImages/pattern.svg" "$S/assets/images/3DImages/pattern.svg"
dl "assets/images/3DImages/plane.png" "$S/assets/images/3DImages/plane.png"
dl "assets/images/3DImages/space2.png" "$S/assets/images/3DImages/space2.png"
dl "assets/images/3DImages/woman-on-chair.png" "$S/assets/images/3DImages/woman-on-chair.png"
dl "assets/images/3DVideos/colors.mp4" "$S/assets/images/3DVideos/colors.mp4"
dl "assets/images/3DVideos/cyberpunk.mp4" "$S/assets/images/3DVideos/cyberpunk.mp4"
dl "assets/images/new/Clear_Capital.jpg" "$S/assets/images/new/Clear_Capital.jpg"
dl "assets/images/new/Clear_Capital.svg" "$S/assets/images/new/Clear_Capital.svg"
dl "assets/images/new/Zara_Led.svg" "$S/assets/images/new/Zara_Led.svg"
dl "assets/images/portfolio-image/1 Keener Investment.png" "$S/assets/images/portfolio-image/1%20Keener%20Investment.png"
dl "assets/images/portfolio-image/1-zara-led-min.jpg" "$S/assets/images/portfolio-image/1-zara-led-min.jpg"
dl "assets/images/portfolio-image/10 Zara LED.jpg" "$S/assets/images/portfolio-image/10%20Zara%20LED.jpg"
dl "assets/images/portfolio-image/11 Books by Berry.png" "$S/assets/images/portfolio-image/11%20Books%20by%20Berry.png"
dl "assets/images/portfolio-image/12 Aesthetic Lab.jpg" "$S/assets/images/portfolio-image/12%20Aesthetic%20Lab.jpg"
dl "assets/images/portfolio-image/13 Clear Capital.jpg" "$S/assets/images/portfolio-image/13%20Clear%20Capital.jpg"
dl "assets/images/portfolio-image/14 Malachite Innovations.jpg" "$S/assets/images/portfolio-image/14%20Malachite%20Innovations.jpg"
dl "assets/images/portfolio-image/15 Blackacre Builders.jpg" "$S/assets/images/portfolio-image/15%20Blackacre%20Builders.jpg"
dl "assets/images/portfolio-image/16 Texas Olive.png" "$S/assets/images/portfolio-image/16%20Texas%20Olive.png"
dl "assets/images/portfolio-image/2 Parkspring.png" "$S/assets/images/portfolio-image/2%20Parkspring.png"
dl "assets/images/portfolio-image/2-aesthetic-lab-min.jpg" "$S/assets/images/portfolio-image/2-aesthetic-lab-min.jpg"
dl "assets/images/portfolio-image/2-aesthetic-lab.jpg" "$S/assets/images/portfolio-image/2-aesthetic-lab.jpg"
dl "assets/images/portfolio-image/3 Mr Reward.png" "$S/assets/images/portfolio-image/3%20Mr%20Reward.png"
dl "assets/images/portfolio-image/3-clear-capital-min.jpg" "$S/assets/images/portfolio-image/3-clear-capital-min.jpg"
dl "assets/images/portfolio-image/4 REO Spice.png" "$S/assets/images/portfolio-image/4%20REO%20Spice.png"
dl "assets/images/portfolio-image/4-books-by-berry.jpg" "$S/assets/images/portfolio-image/4-books-by-berry.jpg"
dl "assets/images/portfolio-image/5-texas-olive.jpg" "$S/assets/images/portfolio-image/5-texas-olive.jpg"
dl 'assets/images/portfolio-image/6 D'\''Ambrosio & Menon PLLC.jpg' "$S/assets/images/portfolio-image/6%20D'Ambrosio%20&%20Menon%20PLLC.jpg"
dl "assets/images/portfolio-image/6-malachite-innovations.jpg" "$S/assets/images/portfolio-image/6-malachite-innovations.jpg"
dl "assets/images/portfolio-image/7 EnviroSep.jpg" "$S/assets/images/portfolio-image/7%20EnviroSep.jpg"
dl "assets/images/portfolio-image/7-blackacre-builders.jpg" "$S/assets/images/portfolio-image/7-blackacre-builders.jpg"
dl "assets/images/portfolio-image/Blackacre_Builders.svg" "$S/assets/images/portfolio-image/Blackacre_Builders.svg"
dl "assets/images/portfolio-image/Malachite.svg" "$S/assets/images/portfolio-image/Malachite.svg"
dl "assets/images/portfolio-image/Southland.webp" "$S/assets/images/portfolio-image/Southland.webp"
dl "assets/images/portfolio-image/al-portfolio-icon.png" "$S/assets/images/portfolio-image/al-portfolio-icon.png"
dl "assets/images/portfolio-image/bbb-icon.png" "$S/assets/images/portfolio-image/bbb-icon.png"
dl "assets/images/portfolio-image/cityside.jpg" "$S/assets/images/portfolio-image/cityside.jpg"
dl "assets/images/portfolio-image/just falafel.png" "$S/assets/images/portfolio-image/just%20falafel.png"
dl "assets/images/portfolio-image/keener management.jpg" "$S/assets/images/portfolio-image/keener%20management.jpg"
dl "assets/images/portfolio-image/premiere.png" "$S/assets/images/portfolio-image/premiere.png"
dl "assets/images/portfolio-image/ssn.png" "$S/assets/images/portfolio-image/ssn.png"
dl "assets/images/portfolio-image/texas-olive-icon.png" "$S/assets/images/portfolio-image/texas-olive-icon.png"

# ===== ABOUT =====
for i in $(seq 1 44); do
  dl "assets/images/3d-grid-img/$i.webp" "$S/assets/images/3d-grid-img/$i.webp"
  dl "assets/images/3d-grid-img/600/$i.webp" "$S/assets/images/3d-grid-img/600/$i.webp"
  dl "assets/images/3d-grid-img/mobile/$i.webp" "$S/assets/images/3d-grid-img/mobile/$i.webp"
done
dl "assets/images/new-about/bridge-1x.webp" "$S/assets/images/new-about/bridge-1x.webp"
dl "assets/images/new-about/bridge-2x.webp" "$S/assets/images/new-about/bridge-2x.webp"
dl "assets/images/new-about/buildings-1x.webp" "$S/assets/images/new-about/buildings-1x.webp"
dl "assets/images/new-about/buildings-2x.webp" "$S/assets/images/new-about/buildings-2x.webp"
dl "assets/images/new-about/cloud-dark.webp" "$S/assets/images/new-about/cloud-dark.webp"
dl "assets/images/new-about/cloud-white-a.webp" "$S/assets/images/new-about/cloud-white-a.webp"
dl "assets/images/new-about/cloud-white-b.webp" "$S/assets/images/new-about/cloud-white-b.webp"
dl "assets/images/new-about/decisive.webp" "$S/assets/images/new-about/decisive.webp"
dl "assets/images/new-about/focused.webp" "$S/assets/images/new-about/focused.webp"
dl "assets/images/new-about/skyline-silhouette.webp" "$S/assets/images/new-about/skyline-silhouette.webp"
dl "assets/images/new-about/street-1x.webp" "$S/assets/images/new-about/street-1x.webp"
dl "assets/images/new-about/street-2x.webp" "$S/assets/images/new-about/street-2x.webp"
dl "assets/images/new-about/uncompromising.webp" "$S/assets/images/new-about/uncompromising.webp"
dl "assets/cdn/7about.gif" "https://71three.sfo3.cdn.digitaloceanspaces.com/7about.gif"

# ===== CONTACT =====
dl "assets/images/cockpit-portrait.webp" "$S/assets/images/cockpit-portrait.webp"
dl "assets/images/cockpit.webp" "$S/assets/images/cockpit.webp"
dl "assets/cdn/7contactd.mp4" "https://71three.sfo3.cdn.digitaloceanspaces.com/7contactd.mp4"
dl "assets/cdn/7contactm.mp4" "https://71three.sfo3.cdn.digitaloceanspaces.com/7contactm.mp4"

# ===== HOMEPAGE (desktop hero video, missed last time) =====
dl "assets/cdn/7d.mp4" "https://71three.sfo3.cdn.digitaloceanspaces.com/7d.mp4"

# shared (og image + footer icon)
dl "assets/images/71three_og.jpg" "$S/assets/images/71three_og.jpg"
dl "assets/images/insta-icon.png" "$S/assets/images/insta-icon.png"

echo "----"; echo "Downloaded: $ok   Failed: $fail"
