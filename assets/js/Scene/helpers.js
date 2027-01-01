import * as THREE from "./Libs/three.js"
import { SVGLoader } from "./Libs/SVGLoader.js";
import { TextGeometry } from "./Libs/TextGeometry.js";

// Export a function to set up the scene
export function createElementHelpers(scene, loadingManager, camera) {
  const textureLoader = new THREE.TextureLoader(loadingManager);
  console.log("running")
  return {
    createSVG: function (element) {
      const loader = new SVGLoader();
      const x = parseFloat(window.innerWidth < 768 ? (element.dataset.mobileX ? element.dataset.mobileX : element.dataset.x) : element.dataset.x) || 0;
      const y = parseFloat(window.innerWidth < 768 ? (element.dataset.mobileY ? element.dataset.mobileY : element.dataset.y) : element.dataset.y) || 0;
      const z = parseFloat(element.dataset.z) || 0;

      loader.load(element.src, function (data) {
        const group = new THREE.Group();
        if (element.id == "backgroundLogo") {
          group.position.x = -7.6 + x;
          group.position.y = 22.5 + y;
          group.position.z = -z
          group.scale.y *= -1
          group.scale.multiplyScalar(0.055);
        }
        else {
          group.position.x = x;
          group.position.y = y;
          group.position.z = -z
          group.scale.y *= -1
          group.scale.multiplyScalar(0.2);
        }


        let renderOrder = 0;

        for (const path of data.paths) {
          if (element.id == "backgroundLogo") {
            var fillColor = path.userData.style.fill;
            if (fillColor == "none") {
              fillColor = "black"
            }

            const material = new THREE.MeshBasicMaterial({
              color: fillColor,
              opacity: path.userData.style.fillOpacity,
              transparent: true,
              opacity: 0,
              side: THREE.DoubleSide
            });

            const shapes = SVGLoader.createShapes(path);

            for (const shape of shapes) {
              const geometry = new THREE.ShapeGeometry(shape);
              const mesh = new THREE.Mesh(geometry, material);
              mesh.renderOrder = renderOrder++;

              group.add(mesh);
            }
          }

          else {
            const material = new THREE.MeshBasicMaterial({
              color: new THREE.Color().setStyle("#3C3C3C"),
              opacity: 0,
              transparent: true,
              side: THREE.DoubleSide,
              wireframe: false
            });

            for (const subPath of path.subPaths) {

              const geometry = SVGLoader.pointsToStroke(subPath.getPoints(), path.userData.style);

              if (geometry) {

                const mesh = new THREE.Mesh(geometry, material);
                mesh.renderOrder = renderOrder++;
                mesh.name = "background2"
                group.add(mesh);

              }

            }

          }

        }




        scene.add(group);
      })
    },

    createCircleDot: function(element){
      const geometry = new THREE.CircleGeometry(0.3, 64 ); 
      const material = new THREE.MeshBasicMaterial( { color: 0xffffff,transparent:true } ); 
      const circle = new THREE.Mesh( geometry, material ); 
      circle.position.x = parseFloat(element.dataset.x)
      circle.position.y = parseFloat(element.dataset.y)
      circle.position.z = parseFloat(-element.dataset.z)


      scene.add( circle );
    },

    createText3D: function (element, font, boldFont) {
      var text = element.innerHTML
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n')
        .replace(/<p>/gi, '')
      this.createTextFromJSON(
        text,
        [window.innerWidth < 768 ? (element.dataset.mobileX ? element.dataset.mobileX : element.dataset.x) : element.dataset.x, window.innerWidth < 768 ? (element.dataset.mobileY ? element.dataset.mobileY : element.dataset.y) : element.dataset.y, -element.dataset.z],
        font,
        element,
        boldFont
      )
    },

    createImage3D: function (imageElement) {
      if (!imageElement) {
        console.error("No image element provided.");
        return;
      }

      const imageSrc = imageElement.src;
      if (!imageSrc) {
        console.error("Image element does not have a valid src.");
        return;
      }

      imageElement.decode().then(() => {
        const computedStyle = getComputedStyle(imageElement);
        var width = parseFloat(computedStyle.width) / 10;
        var height = parseFloat(computedStyle.height) / 10;


        if (imageElement.id == "background") {
          const imageAspect = width / height;
          const screenAspect = window.innerWidth / window.innerHeight;



          // Adjust plane size to cover the screen while keeping the aspect ratio
          if (imageAspect > screenAspect) {
            width = 2 * Math.tan((camera.fov * Math.PI) / 360) * (700) * screenAspect;
            height = width / imageAspect;
          } else {
            height = 2 * Math.tan((camera.fov * Math.PI) / 360) * (300);
            width = height * imageAspect;
          }
        }


        if (!width || !height) {
          console.error("Failed to retrieve image dimensions.");
          return;
        }

        const x = parseFloat(window.innerWidth < 768 ? (imageElement.dataset.mobileX ? imageElement.dataset.mobileX : imageElement.dataset.x) : imageElement.dataset.x) || 0;
        const y = parseFloat(window.innerWidth < 768 ? (imageElement.dataset.mobileY ? imageElement.dataset.mobileY : imageElement.dataset.y) : imageElement.dataset.y) || 0;
        const z = parseFloat(imageElement.dataset.z) || 0;

        textureLoader.load(
          imageSrc,
          (texture) => {
              texture.colorSpace = THREE.SRGBColorSpace

            const geometry = new THREE.PlaneGeometry(width, height);

            const material = new THREE.MeshBasicMaterial({
              map: texture,
              transparent: true,
              opacity: 0,
              side: THREE.DoubleSide
            });

            const mesh = new THREE.Mesh(geometry, material);
            mesh.name = imageElement.id

            mesh.rotation.set(0, 0, 0)
            mesh.position.set(x, y, -z);

            scene.add(mesh);
          },
          undefined,
          (error) => {
            console.error("Error loading image texture:", error);
          }
        );
      })
    },

    createVideo3D: function (videoElement) {
      if (!videoElement) {
        console.error("No video element provided.");
        return;
      }

      const computedStyle = getComputedStyle(videoElement);
      const width = parseFloat(computedStyle.width) / 10;
      const height = parseFloat(computedStyle.height) / 10;

      if (!width || !height) {
        console.error("Failed to retrieve video dimensions.");
        return;
      }

      const x = parseFloat(videoElement.dataset.x) || 0;
      const y = parseFloat(videoElement.dataset.y) || 0;
      const z = parseFloat(videoElement.dataset.z) || 0;

      videoElement.play()

      const videoTexture = new THREE.VideoTexture(videoElement);
      videoTexture.colorSpace = THREE.SRGBColorSpace;

      const geometry = new THREE.PlaneGeometry(width, height);

      const material = new THREE.MeshBasicMaterial({
        map: videoTexture,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = videoElement.id;

      mesh.rotation.set(0, 0, 0);
      mesh.position.set(x, y, -z);

      scene.add(mesh);
    },

    createTextFromJSON: function (
      textContent,
      position,
      font,
      htmlElement,
      boldFont
    ) {
      let computedFontSize = 30;
      var computedStyles;
      if (htmlElement) {
        computedStyles = window.getComputedStyle(htmlElement);
        computedFontSize = parseFloat(computedStyles.fontSize);
      }

      const scaleFactor = 0.033 * 2;
      const calculatedSize = computedFontSize * scaleFactor;
      const lineHeight = parseFloat(computedStyles.lineHeight) * scaleFactor;

      const defaultOptions = {
        size: calculatedSize,
        depth: false
      };

      const textOptions = { ...defaultOptions };
      var alignment = computedStyles.textAlign


      const lines = textContent
        .replace(/<br\s*\/?>/gi, "\n")
        .split("\n")
        .filter((line) => line.trim() !== "");

      const totalHeight = lines.length * lineHeight;
      const centerY = position[1] - totalHeight / 2 + lineHeight / 2;

      lines.forEach((line, index) => {
        const textGeometry = new TextGeometry(line.trim(), {
          font: computedStyles.fontWeight > 400 ? boldFont : font,
          ...textOptions,
        });
        if (alignment === "center") {
          textGeometry.center();
        }

        const textMaterial = new THREE.MeshBasicMaterial({ color: computedStyles.color, opacity: 0, transparent: true });
        const baseColor = textMaterial.color.clone();
        const isDarkInk = (baseColor.r + baseColor.g + baseColor.b) / 3 < 0.28;
        if (isDarkInk && document.documentElement.dataset.studioTheme === 'dark') {
          textMaterial.color.setHex(0xfcfbff);
        }

        const textMesh = new THREE.Mesh(textGeometry, textMaterial);
        textMesh.userData.isSceneText = true;
        textMesh.userData.isDarkInk = isDarkInk;
        textMesh.userData.baseColor = baseColor;

        textMesh.position.set(
          position[0],
          centerY - index * lineHeight,
          position[2]
        );

        scene.add(textMesh);
      });

      // else {
      // const textGeometry = new TextGeometry(textContent, {
      //   font: computedStyles.fontWeight > 400 ? boldFont : font,
      //   ...textOptions,
      // });

      // const textMaterial = new THREE.MeshBasicMaterial({ color: computedStyles.color,opacity:0,transparent:true });

      // const textMesh = new THREE.Mesh(textGeometry, textMaterial);

      // textMesh.position.set(
      //   position[0],
      //   position[1],
      //   position[2]
      // );

      // scene.add(textMesh);
      // }
    },

    updateMeshOpacityByDistance: function (
      camera,
      meshObject,
      check,
      minDistance = 3,
      maxDistance = 60,
      fadeStartDistance = 50
    ) {
      if (!meshObject.material || !('opacity' in meshObject.material)) {
        console.warn('The object does not have a material with an opacity property.');
        return;
      }

      // Handle specific objects with custom distances
      if (meshObject.name === "background") {
        maxDistance = 200;
        fadeStartDistance = 180;
      }


      // Calculate distance between the camera and the object
      var distance;
      if (meshObject.parent.type == "Scene") {
        distance = meshObject.position.distanceTo(camera.position);
      }
      else {
        distance = meshObject.parent.position.distanceTo(camera.position);
      }

      // Initialize opacity
      let opacity = 1;

      // Logic for opacity calculation
      if (distance > fadeStartDistance) {
        // Linear interpolation of opacity between fadeStartDistance and maxDistance
        opacity = 1 - ((distance - fadeStartDistance) / (maxDistance - fadeStartDistance));
        opacity = Math.max(0, Math.min(1, opacity)); // Clamp between 0 and 1
      }

      if (meshObject.name === "background") {
        if (distance < 75) {
          opacity = 1 - ((75 - distance) / (75 - 70));
          opacity = Math.max(0, Math.min(1, opacity)); // Clamp between 0 and 1
        }
      }
      if (!check && meshObject.name !== "background2") {
        // Apply opacity to the material
        meshObject.material.transparent = true;
        meshObject.material.opacity = opacity;


        // Optionally, disable pointer events based on opacity
        if (opacity <= 0) {
          meshObject.visible = false; // Hide the mesh completely when fully transparent
        }
        else {
          meshObject.visible = true;
        }
      }
      else {
        return opacity
      }
    }
  };
}