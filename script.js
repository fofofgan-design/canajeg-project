/* ================================================
   CANAJEGG 2026 – JAVASCRIPT COMPLET
   ================================================ */


/* ═══════════════════════════════
   1. PARTICULES (canvas)
═══════════════════════════════ */

(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  const COLORS = [
    'rgba(77,143,232,',
    'rgba(29,95,212,',
    'rgba(240,192,64,',
    'rgba(201,150,10,',
  ];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x:     Math.random() * W,
      y:     Math.random() * H,
      r:     Math.random() * 2.5 + 0.5,
      vx:    (Math.random() - 0.5) * 0.4,
      vy:    -Math.random() * 0.5 - 0.1,
      alpha: Math.random() * 0.5 + 0.1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 80 }, createParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.alpha + ')';
      ctx.fill();
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10 || p.x < -10 || p.x > W + 10) {
        Object.assign(p, createParticle(), { y: H + 5 });
      }
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  init();
  draw();
})();


/* ═══════════════════════════════
   2. SLIDESHOW (page 1)
═══════════════════════════════ */

(function initSlideshow() {
  const slides = document.querySelectorAll('.slide:not(.slide-overlay)');
  const dots   = document.querySelectorAll('.dot');
  if (!slides.length) return;

  let current = 0;

  function goTo(n) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  // Autoplay toutes les 4 secondes
  setInterval(() => goTo(current + 1), 4000);

  // Clic sur les dots
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));
})();


/* ═══════════════════════════════
   3. COMPTE À REBOURS (pages 1 & 2)
═══════════════════════════════ */

const DATE_CLOTURE = new Date('2026-05-31T23:59:59');

function majCompteur() {
  const diff = DATE_CLOTURE - new Date();
  const pad  = n => String(Math.floor(Math.max(n, 0))).padStart(2, '0');

  const vals = {
    j: pad(diff / 86400000),
    h: pad((diff % 86400000) / 3600000),
    m: pad((diff % 3600000)  / 60000),
    s: pad((diff % 60000)    / 1000),
  };

  // Met à jour TOUS les éléments data-unit sur les deux pages
  document.querySelectorAll('[data-unit]').forEach(el => {
    el.textContent = diff > 0 ? vals[el.dataset.unit] : '00';
  });
}

setInterval(majCompteur, 1000);
majCompteur(); // lancement immédiat


/* ═══════════════════════════════
   4. CODE D'ACCÈS
═══════════════════════════════ */

/* ⚙️  MODIFIE CETTE LISTE pour mettre tes vrais codes */
const CODES_VALIDES = [
  'CANA2026',
  'CAMP2026',
  'JEGG2026',
  // Ajoute autant de codes que tu veux :
  // 'KOFFI001',
  // 'AMINA002',
];

function verifierCode() {
  const input = document.getElementById('code-input');
  const btn   = document.getElementById('btn-code');
  const err   = document.getElementById('code-error');

  // Retire les états visuels en cours de saisie
  input.classList.remove('erreur', 'valide');
  err.classList.remove('visible');

  // Active le bouton dès 4 caractères
  btn.disabled = input.value.trim().length < 4;
}

function accederFormulaire() {
  const input = document.getElementById('code-input');
  const err   = document.getElementById('code-error');
  const val   = input.value.trim().toUpperCase();

  // Vérification
  if (!CODES_VALIDES.includes(val)) {
    input.classList.add('erreur');
    err.classList.add('visible');
    input.focus();

    // Retire l'erreur quand on retape
    input.addEventListener('input', () => {
      input.classList.remove('erreur');
      err.classList.remove('visible');
    }, { once: true });
    return;
  }

  // ✅ Code valide → animation de sortie page 1 + entrée page 2
  input.classList.add('valide');

  const page1 = document.getElementById('page-code');
  const page2 = document.getElementById('page-form');

  page1.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  page1.style.opacity    = '0';
  page1.style.transform  = 'translateY(-20px)';

  setTimeout(() => {
    page1.classList.add('hidden');

    page2.classList.remove('hidden');
    page2.classList.add('page-enter');

    // Lancer le compte à rebours maintenant que la page 2 est visible
    majCompteur();
    
    // Scroll en haut
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 480);
}


/* ═══════════════════════════════
   5. VALIDATION FORMULAIRE
═══════════════════════════════ */

const REQUIS = ['prenom', 'nom', 'sexe', 'tel', 'quartier', 'eglise'];

function valider() {
  let ok = true;
  REQUIS.forEach(id => document.getElementById(id).classList.remove('erreur'));

  REQUIS.forEach(id => {
    const el = document.getElementById(id);
    if (!el.value.trim()) {
      el.classList.add('erreur');
      ok = false;
      el.addEventListener('input',  () => el.classList.remove('erreur'), { once: true });
      el.addEventListener('change', () => el.classList.remove('erreur'), { once: true });
    }
  });
  return ok;
}


/* ═══════════════════════════════
   6. SOUMETTRE
═══════════════════════════════ */

function soumettre() {
  if (!valider()) {
    const card = document.getElementById('step-form');
    card.classList.remove('do-shake');
    void card.offsetWidth;
    card.classList.add('do-shake');
    card.addEventListener('animationend', () => card.classList.remove('do-shake'), { once: true });

    const premier = document.querySelector('.erreur');
    if (premier) {
      premier.scrollIntoView({ behavior: 'smooth', block: 'center' });
      premier.focus();
    }
    return;
  }

  const donnees = {
    prenom:   document.getElementById('prenom').value.trim(),
    nom:      document.getElementById('nom').value.trim(),
    sexe:     document.getElementById('sexe').value,
    tel:      document.getElementById('tel').value.trim(),
    quartier: document.getElementById('quartier').value.trim(),
    eglise:   document.getElementById('eglise').value.trim(),
    email:    document.getElementById('email').value.trim(),
  };

 // ── Envoi WhatsApp ──
  const message = `
🏕️ *NOUVELLE INSCRIPTION CANAJEGG 2026*

👤 *Nom :* ${donnees.prenom} ${donnees.nom.toUpperCase()}
⚧ *Sexe :* ${donnees.sexe}
📱 *Téléphone :* ${donnees.tel}
🏘️ *Quartier :* ${donnees.quartier}
🏛️ *Église :* ${donnees.eglise}
📧 *Email :* ${donnees.email || 'Non renseigné'}
  `.trim();

  const numero = '22893545885'; //
  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(message)}`, '_blank');

  afficherSucces(donnees.prenom, donnees.nom);
}


/* ═══════════════════════════════
   7. ENVOI FORMSPREE (optionnel)
═══════════════════════════════ */

/*
async function envoyerFormspree(data, id) {
  const btn = document.querySelector('.btn-gold');
  btn.disabled    = true;
  btn.textContent = 'Envoi en cours…';

  try {
    const res = await fetch('https://formspree.io/f/' + id, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(data),
    });

    if (res.ok) {
      afficherSucces(data.prenom, data.nom);
    } else {
      alert('Erreur lors de l\'envoi. Réessaie ou contacte un responsable.');
      btn.disabled    = false;
      btn.textContent = '✅ Envoyer ma fiche d\'inscription';
    }
  } catch (e) {
    alert('Problème de connexion. Vérifie ta connexion internet.');
    btn.disabled    = false;
    btn.textContent = '✅ Envoyer ma fiche d\'inscription';
  }
}
*/


/* ═══════════════════════════════
   8. AFFICHER SUCCÈS
═══════════════════════════════ */

function afficherSucces(prenom, nom) {
  document.getElementById('form-fields').classList.add('hidden');
  document.getElementById('success-name').textContent = prenom + ' ' + nom.toUpperCase();

  const success = document.getElementById('success');
  success.classList.remove('hidden');
  success.scrollIntoView({ behavior: 'smooth', block: 'center' });
}


/* ═══════════════════════════════
   9. RESET COMPLET
═══════════════════════════════ */

function resetTout() {
  // Vider les champs
  ['prenom','nom','sexe','tel','quartier','eglise','email'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  // Cacher le succès, montrer le formulaire
  document.getElementById('success').classList.add('hidden');
  document.getElementById('form-fields').classList.remove('hidden');

  // Retour à la page 1
  const page1 = document.getElementById('page-code');
  const page2 = document.getElementById('page-form');

  page2.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
  page2.style.opacity    = '0';
  page2.style.transform  = 'translateY(10px)';

  setTimeout(() => {
    page2.classList.add('hidden');
    page2.style.opacity   = '';
    page2.style.transform = '';

    page1.classList.remove('hidden');
    page1.style.opacity   = '0';
    page1.style.transform = 'translateY(10px)';

    void page1.offsetWidth;

    page1.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    page1.style.opacity    = '1';
    page1.style.transform  = 'translateY(0)';

    // Réinitialiser le champ code
    const codeInput = document.getElementById('code-input');
    if (codeInput) {
      codeInput.value = '';
      codeInput.classList.remove('erreur', 'valide');
    }
    document.getElementById('code-error').classList.remove('visible');
    document.getElementById('btn-code').disabled = true;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 380);
}