#!/usr/bin/env bash
# Downloads the 71three.com homepage assets (logo excluded) into ./assets/
# Usage: bash download-assets.sh
set -e
BASE="https://71three.com/assets/images"

dl() { mkdir -p "assets/$1"; curl -L --fail -s -o "assets/$1/$2" "$3" && echo "OK  $1/$2" || echo "FAIL $3"; }

# 1. Hero background video (section: motion-trail-hero)
dl video hero.mp4 "https://71three.sfo3.cdn.digitaloceanspaces.com/7m.mp4"

# 2. 3D ring carousel (section: carousle-3d) - 3 projects x 6 images
for p in aquila jfvegan mrreward; do
  for i in 1 2 3 4 5 6; do
    dl 3d-carousel "$p$i.webp" "$BASE/3d-carrousle/71three-$p$i.webp"
  done
done

# 3. Combined scroll section - moving image columns (12)
for i in $(seq 1 12); do
  dl moving-columns "img-$i.webp" "$BASE/moving-img/mobing-img%20($i).webp"
done

# 4. Hover image trail on "stand out" (6)
for i in 1 2 3 4 5 6; do
  dl motion-trail "trail-$i.webp" "$BASE/motion-trail/motiontrail$i.webp"
done

# 5. Stacked 3D cards - "good fit" section (3)
for i in 1 2 3; do
  dl scroll-cards "card-$i.webp" "$BASE/new-home/scroll-card$i.webp"
done

# 6. Footer icon
dl icons insta-icon.png "$BASE/insta-icon.png"

echo "Done. 41 files (logo excluded)."
