import * as THREE from "./Libs/three.js"
import { FontLoader } from "./Libs/FontLoader.js";
import { CustomScrollTrigger } from "./customScrollTrigger.js";
import { createElementHelpers } from "./helpers.js";



// Browser history scroll restoration
if (history.scrollRestoration) {
    history.scrollRestoration = 'manual';
} else {
    window.onbeforeunload = function () {
        window.scrollTo(0, 0);
    }
}

gsap.registerPlugin(ScrollTrigger);

const pointer = new THREE.Vector2(0.9438202247191012 -0.40920502092050204)

// Scene setup
const scene = new THREE.Scene();

const isDarkTheme = () => document.documentElement.dataset.studioTheme === 'dark';
scene.background = new THREE.Color(isDarkTheme() ? 0x090710 : 0xffffff); // Respect saved theme

var canvasContainer = document.getElementById("canvasContainer")

// Camera
const camera = new THREE.PerspectiveCamera(
  75, 
  window.innerWidth / canvasContainer.clientHeight, 
  0.1, 
  1000
);
camera.position.z = 5;

// Renderer
var canvas = document.getElementById("canvas3D")
const renderer = new THREE.WebGLRenderer({canvas:canvas, antialias:true});
renderer.setSize(window.innerWidth, canvasContainer.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio)

const loadingManager = new THREE.LoadingManager();


var loaded = false

loadingManager.onProgress = function ( url, itemsLoaded, itemsTotal ) {
    // Push real loading progress to the new liquid preloader
    if (window.__preloader) {
        var pct = Math.min(100, Math.round((itemsLoaded / Math.max(itemsTotal, 17)) * 100));
        window.__preloader.setTarget(pct);
    }

	if(itemsLoaded==17){
    if (window.__preloader) window.__preloader.setTarget(100);

    // old loading animation disabled
    // var loader = document.querySelector(".loader")
    // loader.style.opacity = "0"
    // setTimeout(() => { loader.style.display = "none" }, 1000);

    var scrollIcon = document.querySelector(".scroll-icon")
    scrollIcon.style.display = "block"

    // reveal the skip button
    var workSkipBtn = document.querySelector(".work-skip-scroll-btn");
    if (workSkipBtn) {
      workSkipBtn.style.display = "flex";
      workSkipBtn.style.opacity = "1";
    }

    scene.traverse(obj => {
      if(obj.isMesh){
        var opacity = elementHelpers.updateMeshOpacityByDistance(camera, obj,true)
        if(opacity==1){
          gsap.to(obj.material,{opacity:1,duration:1,ease:"power1.out",onComplete:()=>{loaded = true}})
        }
      }
    })
  }
};


var endCam = 20;
const loader = new FontLoader(loadingManager);
const elementHelpers = createElementHelpers(scene,loadingManager,camera);

function addElements(font, boldFont){
  var elements = document.querySelector(".elements-3d").children

  // Build ONE element per frame instead of all in a single synchronous pass.
  // TextGeometry triangulation and SVGLoader parsing are expensive, and doing
  // them all in one task froze the preloader counter mid-count for hundreds
  // of ms. Chunking yields to the counter between elements.
  var index = 0;

  function buildNext() {
    if (index >= elements.length) return;
    const element = elements[index++];
if(window.innerWidth<768){
    element.dataset.x = Math.abs(element.dataset.x * window.innerWidth / 1000) < Math.abs(element.dataset.x) ? element.dataset.x * window.innerWidth / 1000 : element.dataset.x;
  }
      var object3D;
      if(element.nodeName=="SPAN"){
        object3D = elementHelpers.createText3D(element, font, boldFont)
      }

      if(element.nodeName=="IMG"){
        if(element.className=="svg-3d-logo"){
          elementHelpers.createSVG(element)
        }
        else{
          if(element.id == "circleDot"){
            elementHelpers.createCircleDot(element)
          }
          else{
          elementHelpers.createImage3D(element)
        }
        }
      }
      else if(element.nodeName=="VIDEO"){
        elementHelpers.createVideo3D(element)
      }
      endCam = element.dataset.z - 35
    requestAnimationFrame(buildNext);
  }

  requestAnimationFrame(buildNext);
}

function onMouseMove(event){
  if(event.clientX){
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = - (event.clientY / canvasContainer.clientHeight) * 2 + 1;
  }
}





// Animation loop
function animate() {
  requestAnimationFrame(animate);
  if(camera.position.z<-464 && camera.position.z>-528){
    camera.position.x = 0
    camera.position.y = 0;
  }
  else{
  camera.position.x += (pointer.x*0.5 - camera.position.x) * 0.1;
  camera.position.y += (pointer.y*0.5 - camera.position.y) * 0.1;
  }

  scene.traverse(obj => {
    if(obj.isMesh && loaded){
      elementHelpers.updateMeshOpacityByDistance(camera, obj,false)
    }
  })

  renderer.render(scene, camera);
}


loader.load("assets/fonts/p/Maison Neue Light_Regular.json", (font) => {
  loader.load("assets/fonts/p/MaisonNeueBold_Bold.json", (boldFont) => {
    addElements(font, boldFont)
  })
})

var header = document.querySelector("header")


var currentBackground = "white"

// Usage in your scene
const scrollTrigger = new CustomScrollTrigger({
  trigger: document.querySelector('.scroll-dummy-div'),
  target: camera,
  scrub: window.innerWidth>768 ? 0.05 : 0, // Adjust for smoother/faster scrubbing
  onUpdate: (progress) => {
    camera.position.z = -progress * endCam;
    if(camera.position.z<-10){
      if(window.getComputedStyle(document.querySelector(".scroll-icon")).display=="block"){
        gsap.to(".scroll-icon, .work-skip-scroll-btn",{opacity:0,duration:0.5,onComplete:()=>{
          document.querySelector(".scroll-icon").style.display = "none"
          var workSkipBtn = document.querySelector(".work-skip-scroll-btn");
          if(workSkipBtn) workSkipBtn.style.display = "none"
        }})
      }
    }
    else if(camera.position.z>-10 && camera.position.z<-0){
      if(window.getComputedStyle(document.querySelector(".scroll-icon")).display=="none"){
        document.querySelector(".scroll-icon").style.display = "block"
        var workSkipBtn = document.querySelector(".work-skip-scroll-btn");
        if(workSkipBtn) workSkipBtn.style.display = "flex"
        gsap.to(".scroll-icon, .work-skip-scroll-btn",{opacity:1,duration:0.5})
      }
    }

  if(camera.position.z<-40){
    if(window.getComputedStyle(document.querySelector(".skip-intro")).display=="none"){
        document.querySelector(".skip-intro").style.display = "block"
        gsap.to(".skip-intro",{opacity:1,duration:0.5})
      }
      }
      else if(camera.position.z>-40){
        if(window.getComputedStyle(document.querySelector(".skip-intro")).display=="block"){
        gsap.to(".skip-intro",{opacity:0,duration:0.5,onComplete:()=>{
          document.querySelector(".skip-intro").style.display = "none"
        }})
      }
    }

  if(camera.position.z<-40){
    if(window.getComputedStyle(document.querySelector(".skip-intro")).display=="none"){
        document.querySelector(".skip-intro").style.display = "block"
        gsap.to(".skip-intro",{opacity:1,duration:0.5})
      }
      }
      else if(camera.position.z>-40){
        if(window.getComputedStyle(document.querySelector(".skip-intro")).display=="block"){
        gsap.to(".skip-intro",{opacity:0,duration:0.5,onComplete:()=>{
          document.querySelector(".skip-intro").style.display = "none"
        }})
      }
    }




    if(camera.position.z<-464 && camera.position.z>-528){
      if(currentBackground=="white"){
        scene.traverse((v)=>{
          if(v.name=="background2"){
            v.material.opacity = 1
          }
         })
         scene.background = new THREE.Color(isDarkTheme() ? 0x090710 : 0x000000)
         var hamburger = document.querySelector(".mobile-hamburger")
         if (hamburger) hamburger.style.color = "#fff"

         document.querySelector("#skipIntro").style.color = "#fff"

         document.querySelector(".scroll-icon").style.setProperty('--borderColor', "#fff")


        currentBackground="black"
      }
    }
    else{
      if(currentBackground=="black"){
       scene.traverse((v)=>{
        if(v.name=="background2"){
          v.material.opacity = 0
        }
       })
       const dark = isDarkTheme();
       scene.background = new THREE.Color(dark ? 0x090710 : 0xffffff)
  var hamburger = document.querySelector(".mobile-hamburger")
  if (hamburger) hamburger.style.color = dark ? "#fff" : "#000"

  document.querySelector("#skipIntro").style.color = dark ? "#fff" : "#000"
    document.querySelector(".scroll-icon").style.setProperty('--borderColor', dark ? "#fff" : "#000")
        
        currentBackground="white"
      }
    }

    document.firstElementChild.style.zoom = "100%";

    if(progress>0.999){
         document.querySelector(".skip-intro").style.display = "none"
    }
  }


});

animate();

function applySceneTheme() {
  const dark = isDarkTheme();
  const forceBlackBg = currentBackground === "black";
  scene.background = new THREE.Color(dark ? 0x090710 : (forceBlackBg ? 0x000000 : 0xffffff));
  scene.traverse((node) => {
    if (node.userData?.isSceneText && node.userData.isDarkInk && node.material?.color) {
      node.material.color.copy(dark ? new THREE.Color(0xfcfbff) : node.userData.baseColor);
    }
  });
  const uiColor = (dark || forceBlackBg) ? "#fff" : "#000";
  const skip = document.querySelector("#skipIntro");
  const scrollIcon = document.querySelector(".scroll-icon");
  const hamburger = document.querySelector(".mobile-hamburger");
  if (skip) skip.style.color = uiColor;
  if (scrollIcon) scrollIcon.style.setProperty('--borderColor', uiColor);
  if (hamburger && !document.body.classList.contains('menu-open')) hamburger.style.color = uiColor;
}
applySceneTheme();
new MutationObserver(applySceneTheme).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-studio-theme'],
});


function skipIntro(){
  var content = document.querySelector(".content")
  const y = content.getBoundingClientRect().top + window.scrollY;
  window.scroll({
    top: y,
    behavior: 'smooth'
  });
}




 // ScrollTrigger animation for the box
 gsap.to("#canvas3D", {
   scrollTrigger: {
     trigger: ".content", // Element that triggers animation
     start: "top bottom",     // Start when top of trigger is at center of viewport
     end: "+=100%",    // End when bottom of trigger is at center of viewport
     scrub: 1,             // Smooth scrubbing effect

     onEnter:()=>{
      document.querySelector("header").classList.add("header-fixed")
     },
     onLeaveBack:()=>{
      if (!document.body.classList.contains("menu-open")) {
        document.querySelector("header").classList.remove("header-fixed")
      }
     }

     },
     
 
   opacity: 0 // Change background color
 });


// Responsive handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / canvasContainer.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, canvasContainer.clientHeight);
});

if(window.innerWidth>768){
window.addEventListener("mousemove", onMouseMove)
}

document.getElementById("skipIntro").addEventListener("click",skipIntro)
var workSkipBtnEl = document.querySelector(".work-skip-scroll-btn");
if(workSkipBtnEl) workSkipBtnEl.addEventListener("click", function(e){ e.preventDefault(); skipIntro(); })