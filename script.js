/* ===================================================================
   Fred.AI Studio — script.js
   Vanilla JS, no dependencies. Organized as small, named functions
   inside one IIFE to avoid polluting the global scope.
   =================================================================== */
(function(){
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav: solid background once scrolled ---------- */
  function initNavScrollState(){
    var header = document.querySelector('.topbar');
    if(!header) return;
    window.addEventListener('scroll', function(){
      header.classList.toggle('scrolled', window.scrollY > 8);
    }, {passive:true});
  }

  /* ---------- Scroll reveal ---------- */
  function initScrollReveal(){
    var revealEls = document.querySelectorAll('.reveal');
    if(!revealEls.length) return;

    if(prefersReduced){
      revealEls.forEach(function(el){ el.classList.add('in-view'); });
      return;
    }

    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, {threshold:0.12, rootMargin:'0px 0px -6% 0px'});

    revealEls.forEach(function(el){ io.observe(el); });
  }

  /* ---------- Hero trace panel: looping log sequence ---------- */
  function initTraceSequence(){
    var trace = document.querySelector('.trace-sequence');
    if(!trace) return;

    function play(){
      trace.classList.remove('play');
      void trace.offsetWidth; /* force reflow so the animation restarts */
      trace.classList.add('play');
    }

    if(prefersReduced){
      trace.classList.add('play');
      return;
    }
    play();
    setInterval(play, 7200);
  }

  /* ---------- FAQ accordion ---------- */
  function initFaqAccordion(){
    document.querySelectorAll('.faq-item').forEach(function(item){
      var btn = item.querySelector('.faq-q');
      var panel = item.querySelector('.faq-a');
      if(!btn || !panel) return;
      btn.addEventListener('click', function(){
        var isOpen = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
        panel.style.maxHeight = isOpen ? panel.scrollHeight + 'px' : '0px';
      });
    });
  }

  /* ---------- Hero network canvas ----------
     A quiet, low-opacity node network confined to the hero section.
     Monochrome only — the page's one accent color is left to the rest
     of the UI so this stays ambient texture, not a focal element. */
  function initHeroNetwork(){
    var canvas = document.getElementById('hero-canvas');
    if(!canvas) return;
    var ctx = canvas.getContext('2d');
    if(!ctx) return;

    var hero = canvas.closest('.hero');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var particles = [];
    var running = false;
    var rafId = null;
    var resizeTimer = null;

    var LINK_DISTANCE = 130;
    var DOT_COLOR = 'rgba(245,245,245,0.35)';
    var LINE_COLOR_BASE = '161,161,170'; /* matches --muted */

    function seedParticles(w, h){
      var count = Math.max(24, Math.min(70, Math.round((w * h) / 18000)));
      particles = [];
      for(var i = 0; i < count; i++){
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25
        });
      }
    }

    function resize(){
      var rect = hero.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles(rect.width, rect.height);
    }

    function drawFrame(){
      var w = canvas.width / dpr, h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);

      for(var i = 0; i < particles.length; i++){
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if(p.x < 0 || p.x > w) p.vx *= -1;
        if(p.y < 0 || p.y > h) p.vy *= -1;
      }

      for(var a = 0; a < particles.length; a++){
        for(var b = a + 1; b < particles.length; b++){
          var dx = particles[a].x - particles[b].x;
          var dy = particles[a].y - particles[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if(dist < LINK_DISTANCE){
            ctx.strokeStyle = 'rgba(' + LINE_COLOR_BASE + ',' + (0.14 * (1 - dist / LINK_DISTANCE)) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = DOT_COLOR;
      for(var i2 = 0; i2 < particles.length; i2++){
        ctx.beginPath();
        ctx.arc(particles[i2].x, particles[i2].y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(){
      drawFrame();
      if(running) rafId = requestAnimationFrame(loop);
    }

    function start(){
      if(running) return;
      running = true;
      loop();
    }

    function stop(){
      running = false;
      if(rafId) cancelAnimationFrame(rafId);
    }

    resize();

    window.addEventListener('resize', function(){
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });

    if(prefersReduced){
      drawFrame(); /* one static frame, no motion */
      return;
    }

    start();
    document.addEventListener('visibilitychange', function(){
      if(document.hidden) stop(); else start();
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    initNavScrollState();
    initScrollReveal();
    initTraceSequence();
    initFaqAccordion();
    initHeroNetwork();
  });
})();
