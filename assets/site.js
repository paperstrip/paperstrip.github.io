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

  /* article : le sommaire suit la lecture */
  (function(){
    var liens = Array.prototype.slice.call(document.querySelectorAll('.sommaire a'));
    if(!liens.length || !('IntersectionObserver' in window)) return;
    var titres = liens.map(function(a){ return document.getElementById(a.hash.slice(1)); });
    function suit(){
      var n = -1;
      titres.forEach(function(t, i){ if(t && t.getBoundingClientRect().top < 180) n = i; });
      liens.forEach(function(a, i){ if(i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    var vu = new IntersectionObserver(suit, {rootMargin:'0px 0px -75% 0px', threshold:[0, 1]});
    titres.forEach(function(t){ if(t) vu.observe(t); });
  })();

  /* ---------- IMAGE PLEIN ÉCRAN ----------
     L'image défile normalement. Une fois au centre de la fenêtre, elle se
     fige : un masque s'ouvre depuis son centre jusqu'aux bords de l'écran
     pendant qu'elle dézoome sur place. Elle se floute alors derrière une
     phrase, puis la page continue. Sur
     téléphone, sans script ou en mouvement réduit, elle reste simplement
     en place. */
  (function(){
    var bloc = document.querySelector('.plein');
    if(!bloc || reduce) return;
    var hero = bloc.parentNode, cadre = bloc.querySelector('.plein-cadre'), image = bloc.querySelector('.plein-image'), fin = bloc.querySelector('.plein-fin'), mots = [], entete = document.getElementById('siteHeader');
    var sommet = 0, course = 0, ouverture = 1, zoom = 1, vue = 0, echelle = 1, carte = 0, largeur = 0, attente = false;
    (function coupe(n){
      Array.prototype.slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType !== 3) return coupe(c);
        var f = document.createDocumentFragment();
        c.textContent.split(/( )/).forEach(function(t){
          if(!t.trim()) return f.appendChild(document.createTextNode(t));
          var x = document.createElement('x-mot'); x.textContent = t; mots.push(x); f.appendChild(x);
        });
        n.replaceChild(f, c);
      });
    })(fin.querySelector('p'));
    function px(nom, v){ hero.style.setProperty(nom, v + 'px'); }
    function mesure(){
      var l = document.documentElement.clientWidth, h = window.innerHeight;
      if(l === largeur && h === vue) return;
      largeur = l; vue = h;
      var actif = window.innerWidth > 600;
      bloc.classList.toggle('anime', actif);
      if(!actif){
        hero.removeAttribute('style'); cadre.removeAttribute('style'); image.removeAttribute('style'); fin.removeAttribute('style'); entete.classList.remove('est-rangee');
        return;
      }
      /* la fenêtre du masque au départ : la largeur du texte, au centre */
      ouverture = Math.round(h * .68); course = Math.round(h * 1.6);
      echelle = document.querySelector('.hero-tete').offsetWidth / l;
      zoom = Math.max(1.06, echelle * .955 / .672);
      carte = Math.min(l * echelle / 2.37, h * .9);
      var avant = (h - carte) / 2;
      px('--l', l); px('--course', course); px('--scene', h); px('--avant', avant);
      px('--reste', Math.round(course + avant + bloc.nextElementSibling.offsetHeight));
      sommet = bloc.getBoundingClientRect().top + window.scrollY;
      place();
    }
    function place(){
      attente = false;
      if(!bloc.classList.contains('anime')) return;
      var y = window.scrollY - sommet;
      var p = Math.min(1, Math.max(0, y / ouverture));
      p = p * p * (3 - 2 * p);
      cadre.style.clipPath = p === 1 ? 'none' : 'inset(' + (vue - carte) / 2 * (1 - p) + 'px ' + largeur * (1 - echelle) / 2 * (1 - p) + 'px round ' + 14 * (1 - p) + 'px)';
      image.style.transform = 'scale(' + (1 + (zoom - 1) * (1 - p)) + ')';
      /* image entière : elle se floute, la phrase arrive mot par mot et reste le temps d'être lue */
      var f = Math.min(1, Math.max(0, (y - ouverture * 1.12) / (vue * .34))), m = Math.max(0, (y - ouverture * 1.45) / (vue * .34));
      f = f * f * (3 - 2 * f);
      /* vrai flou au début, puis la copie déjà floue prend le relais */
      image.style.filter = f > 0 && f < 1 ? 'blur(' + (18 * Math.min(1, f * 1.8)).toFixed(1) + 'px)' : '';
      if(p === 1) image.style.transform = 'scale(' + (1 + .05 * f) + ')';
      fin.style.opacity = Math.max(0, (f - .25) / .75); fin.style.visibility = f ? 'visible' : 'hidden';
      mots.forEach(function(x, n){
        var k = Math.min(1, Math.max(0, m * 1.9 - n / mots.length * .9)); k = 1 - Math.pow(1 - k, 3);
        x.style.opacity = k; x.style.transform = 'translate3d(0,' + 26 * (1 - k) + 'px,0)';
      });
      entete.classList.toggle('est-rangee', y > course * .05 && y < course + vue * .65);
    }
    function refait(){ largeur = 0; mesure(); }
    mesure();
    window.addEventListener('scroll', function(){ if(!attente){ attente = true; requestAnimationFrame(place); } }, {passive:true});
    window.addEventListener('resize', mesure);
    window.addEventListener('load', refait);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(refait);
  })();

  /* ---------- MISES EN SITUATION ----------
     Chaque visuel raconte ce que fait l'outil, dans l'ordre : le document
     arrive, il est lu, il est rangé. Joué en boucle tant qu'il est à l'écran,
     arrêté dès qu'il en sort. */
  (function(){
    if(reduce || !('IntersectionObserver' in window)) return;
    function tous(el, q){ return Array.prototype.slice.call(el.querySelectorAll(q)); }
    function prepare(scene){
      var t = .15, actes = [];
      function un(el, effet, suite){
        if(!el || el.hasAttribute('data-a')) return;
        el.setAttribute('data-a', effet); el.style.setProperty('--t', t.toFixed(2) + 's'); t += suite * .6;
      }
      /* une série démarre posément puis s'enchaîne de plus en plus vite */
      function serie(els, effet, suite){ els.forEach(function(el, i){ un(el, effet, suite * 1.35 * Math.pow(.72, i)); }); }
      /* moment où un trait qui accélère puis freine atteint une position (0 à 1) */
      function quand(pos){
        var a = 0, b = 1;
        for(var i = 0; i < 20; i++){ var u = (a + b) / 2; if(3 * (1 - u) * u * u + u * u * u < pos) a = u; else b = u; }
        return 3 * (1 - a) * (1 - a) * a * .65 + 3 * (1 - a) * a * a * .25 + a * a * a;
      }
      /* le texte s'écrit mot par mot */
      function ecrit(el){
        if(!el || el.children.length) return;
        var mots = el.textContent.split(' '), pas = Math.min(1, 12 / mots.length);
        el.textContent = '';
        mots.forEach(function(m, i){
          var x = document.createElement('x-mot'); x.textContent = m;
          if(i) el.appendChild(document.createTextNode(' '));
          el.appendChild(x); 
          /* les mots longs prennent plus de temps, la ponctuation fait une pause */
          un(x, 'mot', pas * (.03 + m.length * .009 + (/[.,:?!]$/.test(m) ? .22 : 0)));
        });
        t += .1;
      }
      function lecture(page){
        var ligne = document.createElement('span'); ligne.className = 'scan'; page.appendChild(ligne);
        var debut = t; un(ligne, 'scan', 0);
        var marques = tous(page, 'mark');
        marques.forEach(function(m, i){ t = debut + 1.1 * quand(.25 + .6 * i / Math.max(1, marques.length - 1)); un(m, 'lu', 0); });
        t = debut + 1.2;
      }
      /* « Envoyer » se referme sur un avion en papier. Il part vers le message
         du client, et le bouton se rouvre sur « Envoyé ». */
      function envoi(bouton, reponse){
        if(!bouton) return;
        var avion = '<svg viewBox="0 0 24 24"><path d="M21.5 2.5 2.8 9.6l7.3 3.3 3.3 7.3z"/><path d="m21.5 2.5-11.4 10.4"/></svg>';
        bouton.classList.add('b-envoi');
        bouton.innerHTML = '<x-fond></x-fond><x-avant>' + bouton.textContent + '</x-avant><x-vol><x-pli>' + avion + '</x-pli></x-vol><x-apres><svg viewBox="0 0 24 24"><path pathLength="1" d="m5 12.5 4.6 4.7L19 7.5"/></svg><b>Envoyé</b></x-apres>';
        var client = reponse.previousElementSibling, titre = reponse.querySelector('span'), recu = client && client.querySelector('span');
        function change(el, texte, quand){
          if(!el) return;
          var avant = el.textContent;
          actes.push([quand, function(){ el.textContent = texte; el.classList.add('vient'); }, function(){ el.textContent = avant; el.classList.remove('vient'); }]);
        }
        actes.push([t + .5, function(){
          if(!client) return;
          var b = bouton.getBoundingClientRect(), c = client.getBoundingClientRect();
          bouton.style.setProperty('--vx', Math.round(c.right - 34 - b.left - b.width / 2) + 'px');
          bouton.style.setProperty('--vy', Math.round(c.bottom - 30 - b.top - b.height / 2) + 'px');
        }]);
        un(bouton, 'clic', 0);
        tous(bouton, 'x-fond,x-avant,x-vol,x-pli,x-apres,x-apres path,x-apres b').forEach(function(x){ un(x, 'e-' + (x.localName.replace('x-', '')), 0); });
        change(titre, 'Réponse envoyée', t + 1.75); change(recu, 'Répondu à 8\u00a0h\u00a044', t + 1.8);
        t += 2.7;
      }
      function blocs(el){
        if(el.matches('.h-papier')){ un(el, 'papier', .9); lecture(el); }
        else if(el.matches('.h-range')) un(el, 'badge', .4);
        else if(el.matches('.s-mail--rep')){
          un(el, 'pose', .5); ecrit(el.querySelector('p')); t += .45;
          envoi(el.querySelector('i'), el);
        }
        else if(el.matches('.s-prix')){
          /* l'ancien prix partout, puis le nouveau : une fois ici, tout seul là-bas */
          var prix = tous(el, 'b'), neuf = prix.map(function(b){ return b.textContent; });
          prix.forEach(function(b){ b.textContent = '22,90\u00a0€'; b.classList.add('change'); });
          function passe(b, n){ actes.push([t, function(){ b.textContent = neuf[n]; b.classList.add('vient'); setTimeout(function(){ b.classList.remove('vient'); }, 700); }, function(){ b.textContent = '22,90\u00a0€'; b.classList.remove('vient'); }]); }
          t += .5; passe(prix[0], 0); t += .3; un(el.querySelector('svg'), 'trace', .6);
          passe(prix[1], 1); t += .12; passe(prix[2], 2); t += .4;
        }
        else if(el.matches('.etape-carte .m-docs')){
          /* chaque fichier est lu, puis reçoit son étiquette */
          var fichiers = tous(el, 'li'), etiquettes = tous(el, 'em');
          serie(fichiers, 'pose', .16); t += .15;
          var depart = t, ligne = document.createElement('span');
          ligne.className = 'scan'; el.appendChild(ligne); un(ligne, 'scan', 0);
          etiquettes.forEach(function(em, n){
            t = depart + 1.1 * quand(Math.min(.97, (n + .8) / etiquettes.length)); un(em, 'badge', .4);
          });
        }
        else if(el.matches('.m-site')){
          /* la page tombe en place d'un coup, puis la relecture la reprend point par point */
          un(el, 'pose', .5);
          serie(tous(el, '.ms-titre,.ms-photo,.ms-texte,.ms-bouton'), 'pose', .16);
          var etat = el.parentNode.querySelector('.ms-etat'); un(etat, 'badge', 1.5);
          tous(el, '.ms-titre,.ms-photo,.ms-texte').forEach(function(l){ un(l.querySelector('s'), 'avant', .1); un(l.querySelector('b,svg'), 'apres', .85); });
          if(etat){ un(etat.querySelector('s'), 'avant', .1); un(etat.querySelector('b'), 'badge', .4); }
        }
        else if(el.matches('.m-tri')){
          /* en vrac, puis chaque durée se révèle, puis tout se range */
          var lignes = tous(el, 'li'), vrac = lignes.map(function(l, n){ return [n + parseFloat(l.style.getPropertyValue('--k')), l]; }).sort(function(a, b){ return a[0] - b[0]; }).map(function(x){ return x[1]; });
          un(el.querySelector('p'), 'mot', .2);
          serie(vrac.map(function(l){ return l.firstElementChild; }), 'pose', .2); t += .1;
          serie(vrac.map(function(l){ return l.querySelector('em'); }), 'badge', .26); t += .35;
          lignes.forEach(function(l){ un(l, 'tri', .08); }); t += .5;
          el.style.setProperty('--elu', t.toFixed(2) + 's'); t += .15;
          serie(tous(el, 'small'), 'badge', .3);
        }
        else if(el.matches('[data-suite]')){
          /* scène décrite dans la page : data-j="effet durée-avant-la-suite ordre" */
          un(el, 'pose', .45);
          tous(el, '[data-j]').map(function(x, n){ var j = x.getAttribute('data-j').split(' '); return [+(j[2] || 1), n, x, j[0], +j[1]]; })
            .sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; })
            .forEach(function(j){ if(j[3] === 'ecrit') ecrit(j[2]), t += j[4] * .6; else un(j[2], j[3], j[4]); });
          t += .3;
        }
        else if(el.matches('.m-envoi')) serie(tous(el, 'i'), 'depot', .32);
        else if(el.matches('.m-docs,.m-liste')){ serie(tous(el, 'li'), 'pose', .16); t += .1; serie(tous(el, 'em'), 'badge', .32); }
        else if(el.matches('.m-bulle--moi')){
          un(el, 'pose', .4);
          /* trois points qui font la vague, deux fois, avant la réponse */
          var points = document.createElement('x-points'), frappe = t + .15;
          points.innerHTML = '<i></i><i></i><i></i>';
          t += 2.35; ecrit(el); el.appendChild(points);
          var apres = t; t = frappe; un(points, 'points', 0); t = apres;
        }
        else if(el.matches('.m-devis')){ un(el, 'pose', .45); tous(el, 'p').forEach(function(p){ un(p, 'pose', .2); un(p.querySelector('i'), 'large', .3); un(p.querySelector('path'), 'signe', 1.2); }); }
        else if(el.matches('.m-temps')) tous(el, 'i').forEach(function(i){
          /* la barre et l'horloge durent en proportion du temps montré */
          var duree = 1.3 * Math.pow((parseFloat(i.style.width) || 100) / 100, .8), p = i.previousElementSibling;
          un(p, 'mot', .2);
          if(p){
            var h = document.createElement('x-horloge'), a = document.createElement('x-aiguille');
            h.appendChild(a); p.insertBefore(h, p.firstChild); un(a, 'tour', 0);
            a.style.setProperty('--tours', Math.max(1, Math.round(duree * 2.5)));
            a.style.setProperty('--dur', duree + 's');
          }
          un(i, 'large', 0); t += duree + .1;
          i.style.setProperty('--dur', duree + 's');
        });
        else if(el.matches('.m-choix')){
          var choix = el.querySelector('span'), curseur = document.createElement('x-curseur');
          serie(tous(el, 'span'), 'pose', .2); t += .2;
          el.appendChild(curseur); un(curseur, 'vise', 1);
          function relache(){ choix.classList.remove('presse'); }
          actes.push([t, function(){ choix.classList.add('presse'); }, relache], [t + .14, relache, relache]);
          t += .28;
        }
        else if(el.matches('.m-flux')){ un(el.querySelector('b'), 'pose', .5); un(el.querySelector('i'), 'bas', .35); un(el.querySelector('div'), 'mot', .15); serie(tous(el, 'span'), 'pose', .25); t += .3; }
        else if(el.matches('.m-champs')){ un(el, 'pose', .5); serie(tous(el, 'em'), 'badge', .35); }
        else if(el.matches('.m-google')){ un(el, 'pose', .45); ecrit(el.querySelector('b')); un(el.querySelector('p'), 'pose', .3); }
        else if(el.matches('.m-barres,.s-carte')){ un(el, 'pose', .35); serie(tous(el, 'i'), 'haut', .14); un(el.querySelector('.s-axe'), 'mot', .3); t += .15; un(el.querySelector('.s-pluie'), 'badge', .7); t += .15; }
        else if(el.matches('.m-titres,.m-code,.s-groupes')){ serie(tous(el, 'p'), 'pose', .35); }
        else if(el.matches('.s-page')) Array.prototype.forEach.call(el.children, blocs);
        else if(el.matches('.s-etat')) un(el, 'badge', .4);
        else un(el, 'pose', .55);
      }
      if(scene.matches('.demo-cadre')){
        var li = tous(scene, '.demo-recus li'), page = scene.querySelector('.demo-page');
        serie(li, 'pose', .18); t += .2; un(page, 'pose', .4); lecture(page);
        un(scene.querySelector('.demo-nom s'), 'mot', .3); un(scene.querySelector('.demo-nom b'), 'badge', .4);
        serie(tous(scene, 'dl > div'), 'pose', .28); serie(tous(scene, '.demo-recus li span'), 'badge', .28);
        un(scene.querySelector('.demo-note'), 'pose', .3);
      }
      else Array.prototype.forEach.call(scene.children, blocs);
      /* un cadre qui contient d'autres éléments animés est toujours affiché :
         la carte n'est jamais vide, ni avant la scène ni entre deux passages */
      var poses = tous(scene, '[data-a=pose],[data-a=papier]').filter(function(x){ return !x.matches('.m-bulle--moi'); });
      var cadres = poses.filter(function(x){ return x.querySelector('[data-a]'); });
      /* pas de cadre : le premier élément de l'histoire en tient lieu */
      (cadres.length ? cadres : poses.length ? poses.slice(0, 1) : tous(scene, '.m-temps p')).forEach(function(x){ x.setAttribute('data-fixe', ''); });
      return {actes: actes, fin: t, minuteurs: []};
    }
    var plans = new Map();
    /* retour à la première image */
    function remet(s){
      var p = plans.get(s);
      p.minuteurs.forEach(clearTimeout); p.minuteurs = [];
      p.actes.forEach(function(a){ if(a[2]) a[2](); });
      s.classList.add('raz'); s.classList.remove('joue', 'sort');
      void s.offsetWidth;
      s.classList.remove('raz');
    }
    function lance(s){
      var p = plans.get(s);
      if(p.minuteurs.length) return;
      function dans(sec, f){ p.minuteurs.push(setTimeout(f, sec * 1000)); }
      void s.offsetWidth;
      s.classList.add('joue');
      p.actes.forEach(function(a){ dans(a[0], a[1]); });
      dans(p.fin + 7, function(){ s.classList.add('sort'); });
      dans(p.fin + 7.35, function(){ remet(s); lance(s); });
    }
    var oeil = new IntersectionObserver(function(entrees){
      entrees.forEach(function(e){
        if(!e.isIntersecting) remet(e.target);
        else if(e.intersectionRatio >= .29) lance(e.target);
      });
    }, {threshold:[0, .3], rootMargin:'0px 0px -8% 0px'});
    tous(document, '.feuille-scene, .mini, .demo-cadre').forEach(function(s){ plans.set(s, prepare(s)); s.classList.add('avec-cadre'); oeil.observe(s); });
  })();

  /* ---------- CHEMIN DES ÉTAPES ----------
     Une ligne passe par les numéros. Sa partie pleine suit le défilement.
     Mouvement réduit : la ligne est entière dès le départ. */
  Array.prototype.forEach.call(document.querySelectorAll('.chemin'), function(ol){
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    var fond = document.createElementNS(ns, 'path'), plein = document.createElementNS(ns, 'path');
    svg.setAttribute('class', 'chemin-trace'); svg.setAttribute('aria-hidden', 'true');
    svg.appendChild(fond); svg.appendChild(plein); ol.insertBefore(svg, ol.firstChild);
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
      etapes.forEach(function(e, n){ e.classList.toggle('est-passee', y >= points[n].y); });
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
