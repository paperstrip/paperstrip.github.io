(function(){
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-rv]'));

  if(!reduce && 'IntersectionObserver' in window){
    /* décalage calculé entre voisins directs : deux blocs sans rapport
       ne portent plus un délai hérité d'un index global */
    items.forEach(function(el){
      var sibs = Array.prototype.filter.call(el.parentNode.children, function(n){
        return n.hasAttribute && n.hasAttribute('data-rv');
      });
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 3) * 0.08 + 's');
    });

    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
      });
    /* seuil à 0 : un bloc apparaît dès que son haut entre dans l'écran.
       Un seuil en pourcentage ne se déclenche jamais sur un bloc plus haut
       que l'écran (le corps d'un article sur mobile) : la page restait blanche.
       Pas de marge basse : le début de la suite doit apparaître dès qu'il
       dépasse sous le hero, sans attendre qu'on fasse défiler. */
    }, {threshold:0, rootMargin:'0px'});

    /* le hero s'anime à l'arrivée, pas au scroll */
    document.querySelectorAll('.hero-content [data-rv]').forEach(function(el, i){
      el.style.setProperty('--d', (0.1 + i * 0.08) + 's');
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.classList.add('in'); }); });
    });

    items.forEach(function(el){ if(!el.classList.contains('in')) io.observe(el); });
  } else {
    items.forEach(function(el){ el.classList.add('in'); });
  }

  /* en-tête : fond dense dès la sortie du hero */
  var header = document.getElementById('siteHeader'), ticking = false;
  function onScroll(){
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(function(){
      header.classList.toggle('is-stuck', window.scrollY > 70);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* ---------- IMAGE PLEIN ÉCRAN ----------
     L'image défile normalement. Quand elle touche le haut de la fenêtre, elle
     se fige, le menu se range et elle grandit jusqu'à remplir tout l'écran.
     Elle repart ensuite avec la page. Sans script ou en mouvement réduit,
     elle reste simplement en place. */
  (function(){
    var bloc = document.querySelector('.plein');
    if(!bloc || reduce) return;
    var hero = bloc.parentNode, cadre = bloc.querySelector('.plein-cadre'), entete = document.getElementById('siteHeader');
    var sommet = 0, course = 0, scene = 0, vue = 0, echelle = 1, cache = 0, etroit = false, largeur = 0, attente = false;
    bloc.classList.add('anime');
    function px(nom, v){ hero.style.setProperty(nom, v + 'px'); }
    function mesure(){
      var l = document.documentElement.clientWidth, h = window.innerHeight;
      /* la barre d'adresse du téléphone change la hauteur, pas la largeur */
      if(l === largeur && (l <= 600 || h === vue)) return;
      largeur = l; vue = h; etroit = window.innerWidth <= 600;
      /* sur téléphone, on prévoit la barre d'adresse repliée */
      var plein = etroit ? Math.max(h, document.documentElement.clientHeight) + 60 : h;
      var dessin = l * (etroit ? 966 / 532 : .625), carte = l * (etroit ? 700 / 532 : 1 / 2.37);
      scene = Math.round(Math.max(plein, dessin));
      course = Math.round(h * .8);
      echelle = document.querySelector('.hero-tete').offsetWidth / l;
      cache = scene - carte;
      var ciel = scene - dessin + dessin * .376;
      px('--l', l); px('--course', course); px('--scene', scene); px('--dessin', dessin); px('--ciel', ciel);
      hero.style.setProperty('--agrandi', Math.min(1.5, Math.max(1, ciel * .8 / (l * .19))));
      px('--reste', Math.round(scene + course + bloc.nextElementSibling.offsetHeight - carte * echelle));
      sommet = bloc.getBoundingClientRect().top + window.scrollY;
      place();
    }
    function place(){
      attente = false;
      var y = window.scrollY - sommet;
      /* l'image reste un instant en plein écran avant de repartir */
      var p = Math.min(1, Math.max(0, y / (course * .8)));
      p = p * p * (3 - 2 * p);
      var s = echelle + (1 - echelle) * p, c = cache * (1 - p);
      if(p === 1){ cadre.style.transform = 'none'; cadre.style.clipPath = 'none'; }
      else {
        cadre.style.transform = 'translateY(' + (etroit ? 0 : -c * s) + 'px) scale(' + s + ')';
        cadre.style.clipPath = 'inset(' + (etroit ? '0 0 ' + c + 'px 0' : c + 'px 0 0 0') + ' round ' + 14 * (1 - p) / s + 'px)';
      }
      cadre.style.setProperty('--fin', Math.max(0, (p - .72) / .28));
      entete.classList.toggle('est-rangee', y > -entete.offsetHeight && y < course + scene - vue * .35);
    }
    function refait(){ largeur = 0; mesure(); }
    mesure();
    window.addEventListener('scroll', function(){ if(!attente){ attente = true; requestAnimationFrame(place); } }, {passive:true});
    window.addEventListener('resize', mesure);
    window.addEventListener('load', refait);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(refait);
  })();

  /* ---------- CHEMIN DES ÉTAPES ----------
     Une ligne passe par les numéros. Sa partie pleine suit le défilement.
     Mouvement réduit : la ligne est entière dès le départ. */
  Array.prototype.forEach.call(document.querySelectorAll('.chemin'), function(ol){
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    var fond = document.createElementNS(ns, 'path'), plein = document.createElementNS(ns, 'path');
    svg.setAttribute('class', 'chemin-trace'); svg.setAttribute('aria-hidden', 'true');
    svg.appendChild(fond); svg.appendChild(plein); ol.insertBefore(svg, ol.firstChild);
    if(!reduce) ol.classList.add('chemin--anime');
    var etapes = Array.prototype.slice.call(ol.querySelectorAll('.etape'));
    var points = [], long = 0, attente = false;
    function trace(){
      var o = ol.getBoundingClientRect(), d = '';
      points = etapes.map(function(e){
        var r = e.querySelector('.etape-n').getBoundingClientRect();
        return {x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2};
      });
      points.forEach(function(p, i){
        if(!i){ d = 'M' + p.x + ' ' + p.y; return; }
        var a = points[i - 1], m = (a.y + p.y) / 2;
        d += 'C' + a.x + ' ' + m + ' ' + p.x + ' ' + m + ' ' + p.x + ' ' + p.y;
      });
      fond.setAttribute('d', d); plein.setAttribute('d', d);
      long = plein.getTotalLength();
      plein.style.strokeDasharray = long + ' ' + long;
      avance();
    }
    function avance(){
      attente = false;
      if(!points.length) return;
      var y = reduce ? Infinity : window.innerHeight * .62 - ol.getBoundingClientRect().top;
      var bas = 0, haut = long, i, m;
      if(y <= points[0].y) haut = 0;
      else if(y < points[points.length - 1].y){
        for(i = 0; i < 14; i++){ m = (bas + haut) / 2; if(plein.getPointAtLength(m).y < y) bas = m; else haut = m; }
      }
      plein.style.strokeDashoffset = long - haut;
      etapes.forEach(function(e, n){
        e.classList.toggle('est-passee', y >= points[n].y);
        if(y + window.innerHeight * .24 >= points[n].y) e.classList.add('est-vue');
      });
    }
    trace();
    window.addEventListener('scroll', function(){ if(!attente){ attente = true; requestAnimationFrame(avance); } }, {passive:true});
    if('ResizeObserver' in window) new ResizeObserver(trace).observe(ol); else window.addEventListener('resize', trace);
  });

  /* ---------- ACCORDÉONS ----------
     <details> bascule en display:none : l'ouverture est un à-coup. On garde
     l'élément natif (clavier, recherche dans la page, sans JS il fonctionne)
     et on anime sa hauteur autour du changement d'état. */
  if(!reduce){
    Array.prototype.forEach.call(document.querySelectorAll('.faq details'), function(d){
      var sum = d.querySelector('summary');
      if(!sum) return;
      var anim = null;

      function hauteurOuverte(){
        var h = sum.offsetHeight;
        Array.prototype.forEach.call(d.children, function(c){
          if(c !== sum) h += c.offsetHeight + parseFloat(getComputedStyle(c).marginTop || 0);
        });
        return h;
      }

      function joue(de, vers, ferme){
        if(anim) anim.cancel();
        anim = d.animate({height:[de + 'px', vers + 'px']},
                         {duration:320, easing:'cubic-bezier(.215,.61,.355,1)'});
        anim.onfinish = function(){
          anim = null;
          d.style.height = '';
          if(ferme) d.open = false;
        };
        anim.oncancel = function(){ anim = null; };
      }

      sum.addEventListener('click', function(e){
        e.preventDefault();
        var depart = d.offsetHeight;
        if(d.open){
          joue(depart, sum.offsetHeight, true);
        } else {
          d.open = true;
          joue(depart, hauteurOuverte(), false);
        }
      });
    });
  }

  /* ---------- DÉFILEMENT ADOUCI ----------
     Interpolation du défilement à chaque image, façon Lenis. Uniquement sur
     pointeur fin : le tactile a déjà son inertie native, et la lui reprendre
     donne toujours quelque chose de moins bon que ce que fait le système. */
  (function(){
    if(reduce) return;
    if(!window.matchMedia('(pointer:fine)').matches) return;

    var cible = window.scrollY, courant = cible, actif = false, avant = 0;
    /* Plus la valeur est basse, plus la page colle à la molette. En
       millisecondes et non en part par image : la vitesse est la même sur un
       écran 60 Hz et 120 Hz. L'ancien réglage valait environ 130. */
    var TRAINE = 50;

    function max(){
      return document.documentElement.scrollHeight - window.innerHeight;
    }
    function boucle(t){
      var dt = avant ? Math.min(t - avant, 50) : 16;
      avant = t;
      var reste = cible - courant;
      if(Math.abs(reste) < 1){
        courant = cible;
        window.scrollTo({top:courant, behavior:'instant'});
        actif = false; return;
      }
      courant += reste * (1 - Math.exp(-dt / TRAINE));
      /* 'instant' est indispensable : html porte scroll-behavior:smooth, et
         sans lui le navigateur relance sa propre animation à chaque image,
         par-dessus la nôtre. Les deux se battent et le défilement traîne. */
      window.scrollTo({top:courant, behavior:'instant'});
      requestAnimationFrame(boucle);
    }
    function pousse(delta){
      cible = Math.max(0, Math.min(max(), cible + delta));
      if(!actif){ actif = true; avant = 0; requestAnimationFrame(boucle); }
    }

    window.addEventListener('wheel', function(e){
      /* le menu plein écran défile pour son propre compte */
      if(document.body.classList.contains('menu-open')) return;
      if(e.ctrlKey) return;                       /* zoom du navigateur */
      if(e.deltaMode !== 0) return;               /* défilement par ligne ou par page */
      e.preventDefault();
      if(!actif) courant = cible = window.scrollY;
      pousse(e.deltaY);
    }, {passive:false});

    /* toute autre cause de défilement reprend la main : barre, clavier,
       ancre, retour arrière. Sans ça la cible reste sur l'ancienne valeur
       et la molette suivante ramène la page en arrière d'un bond. */
    window.addEventListener('scroll', function(){
      if(!actif) courant = cible = window.scrollY;
    }, {passive:true});
  })();

  /* ---------- MEGA MENU PLEIN ÉCRAN ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('megaMenu');
  var lastFocus = null;

  function focusables(){
    return Array.prototype.filter.call(
      menu.querySelectorAll('a[href], button:not([disabled])'),
      function(el){ return el.offsetParent !== null || el.getClientRects().length; }
    );
  }

  function setMenu(open){
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if(open){
      lastFocus = document.activeElement;
      /* focus au cadre suivant : tant que le style n'est pas recalculé,
         le menu est encore visibility:hidden et refuse le focus */
      requestAnimationFrame(function(){
        var f = focusables();
        if(f.length) f[0].focus();
      });
    } else if(lastFocus){
      lastFocus.focus();
      lastFocus = null;
    }
  }

  /* ---------------------------------------------------------------
     Formulaire de contact : envoi en arriere-plan.

     Le champ cache _next devait renvoyer vers la page de remerciement du
     site, mais Formspree l'a ignore et affichait sa propre page de fin.
     On envoie donc la requete nous-memes et on redirige a la main.

     Sans JavaScript, le formulaire reste un POST classique : _next est
     conserve au cas ou, et au pire l'envoi aboutit quand meme.
     --------------------------------------------------------------- */
  var contact = document.getElementById('contactForm');
  if(contact && window.fetch && window.FormData){
    var bouton = contact.querySelector('button[type="submit"]');
    var erreur = contact.querySelector('.form-erreur');
    var suite = contact.querySelector('input[name="_next"]');
    suite = suite ? suite.value : 'merci/';
    /* _next doit etre absolu pour Formspree ; on n'en garde que le chemin,
       sinon une previsualisation locale part sur le domaine de production. */
    try { suite = new URL(suite, window.location.href).pathname; } catch(e){}

    contact.addEventListener('submit', function(e){
      e.preventDefault();
      if(erreur) erreur.hidden = true;
      var texte = bouton ? bouton.textContent : '';
      if(bouton){ bouton.disabled = true; bouton.textContent = 'Envoi...'; }

      fetch(contact.action, {
        method: 'POST',
        body: new FormData(contact),
        headers: {'Accept': 'application/json'}
      }).then(function(r){
        if(!r.ok) throw new Error(r.status);
        window.location.href = suite;
      }).catch(function(){
        /* On ne fait pas disparaitre le message ecrit : l'adresse directe
           est rappelee pour que rien ne soit perdu. */
        if(bouton){ bouton.disabled = false; bouton.textContent = texte; }
        if(erreur) erreur.hidden = false;
      });
    });
  }

  function isOpen(){ return burger.getAttribute('aria-expanded') === 'true'; }

  burger.addEventListener('click', function(){ setMenu(!isOpen()); });

  /* un lien cliqué referme : les ancres de la même page doivent rester visibles */
  menu.addEventListener('click', function(e){ if(e.target.closest('a')) setMenu(false); });

  document.addEventListener('keydown', function(e){
    if(!isOpen()) return;
    if(e.key === 'Escape'){ setMenu(false); return; }
    if(e.key !== 'Tab') return;
    /* le focus reste enfermé dans le menu tant qu'il est ouvert */
    var f = focusables();
    if(!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  });
})();
