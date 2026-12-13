export class CustomScrollTrigger {
    constructor(options = {}) {
      this.trigger = options.trigger || document.body;
      this.start = options.start || 'top top';
      this.end = options.end || 'bottom bottom';
      this.target = options.target;
      this.onUpdate = options.onUpdate || function(){};
      this.scrub = options.scrub || 0.1; // Scrub intensity
  
      this.scrollProgress = 0;
      this.targetProgress = 0;
      this.totalScrollHeight = this.calculateScrollHeight();
      this.init();
    }
  
    calculateScrollHeight() {
      const triggerRect = this.trigger.getBoundingClientRect();
      return triggerRect.height - window.innerHeight;
    }
  
    init() {
      window.addEventListener('scroll', this.handleScroll.bind(this));
      this.setupScrubAnimation();
    }
  
    handleScroll() {
      const scrollTop = window.scrollY;
      const triggerRect = this.trigger.getBoundingClientRect();
      
      // Calculate target scroll progress
      this.targetProgress = Math.max(0, Math.min(1, 
        scrollTop / this.totalScrollHeight
      ));
    }
  
    setupScrubAnimation() {
      const animate = () => {
        // Smooth interpolation with scrub effect
        this.scrollProgress += 
          (this.targetProgress - this.scrollProgress) * this.scrub;
  
        // Update target with interpolated progress
        this.onUpdate(this.scrollProgress);
  
        requestAnimationFrame(animate);
      };
  
      animate();
    }
  }