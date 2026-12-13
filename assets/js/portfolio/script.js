// JavaScript Document
$(document).ready(function() {
	$('body').trigger('mousemove');
	// Horizontal scroll Start
	gsap.registerPlugin(ScrollTrigger);

	const sections = gsap.utils.toArray(".projects-item");
	let maxWidth = 0;

	const getMaxWidth = () => {
	maxWidth = 0;
	sections.forEach((section) => {
		maxWidth += section.offsetWidth;
	});
	};
	
	ScrollTrigger.addEventListener("refreshInit", getMaxWidth);
	getMaxWidth();
	gsap.to(sections, {
	x: () => `-${maxWidth - window.innerWidth}`,
	ease: "none",
	scrollTrigger: {
		trigger: ".projects-wrp",
		pin: true,
		scrub: 0.3,
		start: "top top",
		end: () => `+=${maxWidth}`,
		invalidateOnRefresh: true,
		toggleClass:  "active",
	}
	});

	sections.forEach((sct, i) => {
	ScrollTrigger.create({
		trigger: sct,
		start: () => 'top top-=' + (sct.offsetLeft - window.innerWidth/2) * (maxWidth / (maxWidth - window.innerWidth)),
		end: () => '+=' + sct.offsetWidth * (maxWidth / (maxWidth - window.innerWidth)),
		invalidateOnRefresh: true,
		toggleClass: {targets: sct, className: "active"}
	});
	});
	// Horizontal scroll End
	window.addEventListener("resize", function () {
		console.log('resized');
		getMaxWidth();
		ScrollTrigger.refresh();
	  });

	// Background Color Change
	window.sections = [...document.querySelectorAll('section')];
    window.lastScrollTop = window.pageYOffset;
	
    document.body.style.background = window.sections[0].getAttribute('data-bg');
	
    window.addEventListener('scroll', onScroll);
    function onScroll() {
		const scrollTop = window.pageYOffset;
		
		const section = window.sections
        .map(section => {
			const el = section;
			const rect = el.getBoundingClientRect();
			return {el, rect};
        })
        .find(section => {
			if(section.el.classList[0] == 'portfolio-wrp'){
				return section.rect.bottom >= (window.innerHeight * .7)
				
			}else{
				return section.rect.bottom >= (window.innerHeight * .3)
			}
		});
		document.body.style.background = section.el.getAttribute('data-bg');
		if(section.el.getAttribute('data-bg') == '#000'){
			document.body.classList.add('black-body');
			document.body.classList.remove('white-body');
		}else{
			document.body.classList.add('white-body');
			document.body.classList.remove('black-body');
		}
    }
	// Background Color Change

	// Custom Cursor Start
	// UPDATE: I was able to get this working again... Enjoy!
	
	var cursor = document.querySelector('.custom-cursor');
	var a = document.querySelectorAll('a');	

	// document.getElementsByClassName('projects-wrp')[0].addEventListener('mouseenter', function(){
	// 	document.getElementsByClassName('custom-cursor')[0].classList.add('drag-pointer');
	// });
	// var cx = 0;
	// var cy = 0;
	// document.getElementsByClassName('projects-wrp')[0].addEventListener('mouseleave', function(){
	// 	document.getElementsByClassName('custom-cursor')[0].classList.remove('drag-pointer');
	// 	cx = 0;
	// 	cy = 0;
	// });

	// document.getElementsByClassName('projects-wrp')[0].addEventListener('mousemove', function(e){
	// 	console.log(e);
	// 	cx = e.clientX;
	// 	cy = e.clientY;
	// 	cursor.style.transform = `translate3d(calc(${cx}px), calc(${cy}px), 0)`
	// 	document.getElementsByClassName('custom-cursor')[0].classList.add('drag-pointer');
	// });

	// document.getElementsByClassName('projects-wrp')[0].addEventListener('mousemove', function(e){
	// 	document.getElementsByClassName('custom-cursor')[0].classList.add('drag-pointer');
	// });
	// Custom Cursor End

	var cursor2 = document.querySelector('.custom-cursor2');
	// var a = document.querySelectorAll('a');	

	// document.getElementsByClassName('faq-section')[0].addEventListener('mouseenter', function(){
	// 	document.getElementsByClassName('custom-cursor2')[0].classList.add('drag-pointer');
	// });

	// document.getElementsByClassName('faq-section')[0].addEventListener('mouseleave', function(){
	// 	document.getElementsByClassName('custom-cursor2')[0].classList.remove('drag-pointer');
	// });

	// document.getElementsByClassName('faq-section')[0].addEventListener('mousemove', function(e){
	// 	var x = e.clientX;
	// 	var y = e.clientY;
	// 	cursor2.style.transform = `translate3d(calc(${e.clientX}px - 50%), calc(${e.clientY}px - 50%), 0)`
	// 	document.getElementsByClassName('custom-cursor2')[0].classList.add('drag-pointer');
	// });


	// document.getElementsByClassName('faq-section')[0].addEventListener('mousemove', function(e){
	// 	var x = e.clientX;
	// 	var y = e.clientY;
	// 	document.getElementsByClassName('custom-cursor2')[0].classList.add('drag-pointer');
	// });
	// Custom Cursor End
	// Faq hover Start

	var viewportWidth = $(window).width();
	if (viewportWidth >= 992) {
		$(".faq-img").hide();
	
		$(".faq-block").hover(function(){
			$(this).find(".faq-img").show();
		},function(){
			$(this).find(".faq-img").hide();
		});
	
		$(".faq-block").mousemove(function(event) {
			var containerWidth = $(this).width();
			var imageWidth = $(".faq-img").width();
			var mouseX = event.pageX - $(this).offset().left;
			var offset = (mouseX / containerWidth - 0.5) * 50;
		
			$(".faq-img").css("transform", "translateX(" + offset + "%)");
		});
		
		$(".faq-block").mouseleave(function() {
			$(".faq-img").css("transform", "translateX(0)");
		});
	} else {
		console.log("else");
	}	

	$(window).on('resize', function(){
		var viewportWidth = $(window).width();
		if (viewportWidth >= 992) {
			console.log("if");
			$(".faq-img").hide();
		
			$(".faq-block").hover(function(){
				console.log("true");
				$(this).find(".faq-img").show();
			},function(){
				$(this).find(".faq-img").hide();
			});
		
			$(".faq-block").mousemove(function(event) {
				var containerWidth = $(this).width();
				var imageWidth = $(".faq-img").width();
				var mouseX = event.pageX - $(this).offset().left;
				var offset = (mouseX / containerWidth - 0.5) * 50;
			
				$(".faq-img").css("transform", "translateX(" + offset + "%)");
			});
			
			$(".faq-block").mouseleave(function() {
				$(".faq-img").css("transform", "translateX(0)");
			});
		} else {
			console.log("else");
		}	
	});

	// Faq hover End

	// Accordian Start
	$('.faq-block').click(function() {
		if($(this).hasClass('open')) {
		  $(this).removeClass('open');
		  $('.faq-block .faq-img').slideUp();
		} else {
		  $('.faq-block').removeClass('open');
		  $(this).addClass('open');
		  $('.faq-block').not('.open').find(".faq-img").slideUp();
		  $(this).find(".faq-img").slideDown();
		}
	});
	// Accordian End

	$(".cards-wrp").slick({
		slidesToShow: 1,
  		slidesToScroll: 1,
		prevArrow: '<button class="slick-prev slick-arrow" aria-label="button"><i class="fa-solid fa-arrow-left"></i></button>',
  		nextArrow: '<button class="slick-next slick-arrow" aria-label="button"><i class="fa-solid fa-arrow-right"></i></button>',
	});


	// Aos Start
	AOS.init({
		once: true,
	});
	// Aos End

	// OFI Browser
	objectFitImages();
});
window.addEventListener('load', function(e){
	console.log('mouse moved');
	$('body').trigger('mousemove');
	$(document).trigger('mousemove');
	var event = new Event('mousemove');  // (*)
window.dispatchEvent(event);
});