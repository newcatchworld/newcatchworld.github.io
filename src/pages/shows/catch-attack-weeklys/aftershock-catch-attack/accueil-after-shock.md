---
title: Accueil | AfterShock
ordre: 20
sections:
- colonnes:
  - fond: '#520b9e'
    blocs:
    - _block: images
      alignement: centre
      liste:
      - largeur: 300
        description: Catch Attack - After Shock Logo
        adresse: https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/0e7778a5-52dd-46c1-a857-2c4770678fd8/dkucgi0-18e53afc-ee82-4d8b-abe5-336937d6b1dc.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi8wZTc3NzhhNS01MmRkLTQ2YzEtYTg1Ny0yYzQ3NzA2NzhmZDgvZGt1Y2dpMC0xOGU1M2FmYy1lZTgyLTRkOGItYWJlNS0zMzY5MzdkNmIxZGMucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.di0FLSrrevtNf2--cQ24fT553k6BNhqCdOYk5wZ-vSU
    - _block: texte
      texte: <h2 class="text-center"><a href="/pages/shows/catch-attack-weeklys/aftershock-catch-attack/resultats-aftershock/">RÉSULTATS DE AFTERSHOCK</a></h2>
- titre: '2026'
  colonnes:
  - blocs:
    - _block: code
      html: |-
        <div class="wrap">
        <div class="netflix-grid">
        <figure class="card">
        <img alt="" class="thumb" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/dJkA9m7PTn8/sddefault.jpg';" src="https://i.ytimg.com/vi/dJkA9m7PTn8/maxresdefault.jpg"/>
        <figcaption class="title"></figcaption>
        <div aria-hidden="true" class="play">
        <svg fill="white" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8 5v14l11-7z"></path></svg>
        </div>
        </figure>
        <figure class="card">
        <img alt="" class="thumb" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/u2_T5V6n7hE/sddefault.jpg';" src="https://i.ytimg.com/vi/u2_T5V6n7hEE/maxresdefault.jpg"/>
        <figcaption class="title"></figcaption>
        <div aria-hidden="true" class="play">
        <svg fill="white" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8 5v14l11-7z"></path></svg>
        </div>
        </figure>
        <div aria-label="Lecteur vidéo" aria-modal="true" class="overlay" role="dialog">
        <div class="player-wrap">
        <button aria-label="Fermer la vidéo" class="close-btn">
        <svg fill="white" height="24" viewbox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M18.3 5.71L12 12.01 5.7 5.71 4.29 7.12 10.59 13.42 4.29 19.71 5.7 21.12 12 14.83 18.3 21.12 19.71 19.71 13.41 13.42 19.71 7.12z"></path></svg>
        </button>
        <iframe allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen="" referrerpolicy="strict-origin-when-cross-origin" src="" title="YouTube video player"></iframe>
        </div>
        </div>
        <script type="a461cf0daface6d4dbdda6c3-text/javascript">
          (function(){
            const overlay = document.getElementById('videoOverlay');
            const iframe = document.getElementById('ytPlayer');
            const closeBtn = document.getElementById('closeOverlay');

            // Quand l'iframe a fini de charger, on fade-in => supprime l'effet de scintillement
            iframe.addEventListener('load', ()=> iframe.classList.add('ready'));

            function openPlayer(videoId){
              // Ouvre d'abord l'overlay pour éviter un flash, puis charge la vidéo dans le frame suivant
              overlay.classList.add('open');
              document.body.style.overflow = 'hidden';

              const params = new URLSearchParams({
                autoplay: 1,
                rel: 0,
                modestbranding: 1,
                controls: 1,
                playsinline: 1
              });

              // Reset l'état visuel
              iframe.classList.remove('ready');
              iframe.src = '';

              // Charge après peinture
              requestAnimationFrame(()=>{
                iframe.src = `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
              });
            }

            function closePlayer(){
              overlay.classList.remove('open');
              document.body.style.overflow = '';
              iframe.src = '';
              iframe.classList.remove('ready');
            }

            document.getElementById('netflixGrid').addEventListener('click', function(e){
              const card = e.target.closest('.card');
              if(!card) return;
              const id = card.getAttribute('data-ytid');
              if(id) openPlayer(id);
            });

            closeBtn.addEventListener('click', closePlayer);
            overlay.addEventListener('click', (e)=>{ if(e.target === overlay) closePlayer(); });
            document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closePlayer(); });
          })();
        </script></div>
        </div>
  - blocs:
    - _block: code
      html: |-
        <div class="wrap">
        <div class="netflix-grid">
        <figure class="card">
        <img alt="" class="thumb" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/xlmWbfVorEQ/sddefault.jpg';" src="https://i.ytimg.com/vi/xlmWbfVorEQ/maxresdefault.jpg"/>
        <figcaption class="title"></figcaption>
        <div aria-hidden="true" class="play">
        <svg fill="white" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8 5v14l11-7z"></path></svg>
        </div>
        </figure>
        <figure class="card">
        <img alt="" class="thumb" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/7Hd4bNXxH7k/sddefault.jpg';" src="https://i.ytimg.com/vi/7Hd4bNXxH7kE/maxresdefault.jpg"/>
        <figcaption class="title"></figcaption>
        <div aria-hidden="true" class="play">
        <svg fill="white" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8 5v14l11-7z"></path></svg>
        </div>
        </figure>
        <figure class="card">
        <img alt="" class="thumb" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/j8qscf55m5E/sddefault.jpg';" src="https://i.ytimg.com/vi/j8qscf55m5E/maxresdefault.jpg"/>
        <figcaption class="title"></figcaption>
        <div aria-hidden="true" class="play">
        <svg fill="white" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8 5v14l11-7z"></path></svg>
        </div>
        </figure>
        <figure class="card">
        <img alt="" class="thumb" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/xJC0m7eduKo/sddefault.jpg';" src="https://i.ytimg.com/vi/xJC0m7eduKo/maxresdefault.jpg"/>
        <figcaption class="title"></figcaption>
        <div aria-hidden="true" class="play">
        <svg fill="white" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8 5v14l11-7z"></path></svg>
        </div>
        </figure>
        <figure class="card">
        <img alt="" class="thumb" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/g7h_bdXZ2cw/sddefault.jpg';" src="https://i.ytimg.com/vi/g7h_bdXZ2cw/maxresdefault.jpg"/>
        <figcaption class="title"></figcaption>
        <div aria-hidden="true" class="play">
        <svg fill="white" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8 5v14l11-7z"></path></svg>
        </div>
        </figure>
        <figure class="card">
        <img alt="" class="thumb" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/shqVEaabwOY/sddefault.jpg';" src="https://i.ytimg.com/vi/shqVEaabwOY/maxresdefault.jpg"/>
        <figcaption class="title"></figcaption>
        <div aria-hidden="true" class="play">
        <svg fill="white" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8 5v14l11-7z"></path></svg>
        </div>
        </figure>
        </div>
        <div aria-label="Lecteur vidéo" aria-modal="true" class="overlay" role="dialog">
        <div class="player-wrap">
        <button aria-label="Fermer la vidéo" class="close-btn">
        <svg fill="white" height="24" viewbox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M18.3 5.71L12 12.01 5.7 5.71 4.29 7.12 10.59 13.42 4.29 19.71 5.7 21.12 12 14.83 18.3 21.12 19.71 19.71 13.41 13.42 19.71 7.12z"></path></svg>
        </button>
        <iframe allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen="" referrerpolicy="strict-origin-when-cross-origin" src="" title="YouTube video player"></iframe>
        </div>
        </div>
        <script type="a461cf0daface6d4dbdda6c3-text/javascript">
          (function(){
            const overlay = document.getElementById('videoOverlay');
            const iframe = document.getElementById('ytPlayer');
            const closeBtn = document.getElementById('closeOverlay');

            // Quand l'iframe a fini de charger, on fade-in => supprime l'effet de scintillement
            iframe.addEventListener('load', ()=> iframe.classList.add('ready'));

            function openPlayer(videoId){
              // Ouvre d'abord l'overlay pour éviter un flash, puis charge la vidéo dans le frame suivant
              overlay.classList.add('open');
              document.body.style.overflow = 'hidden';

              const params = new URLSearchParams({
                autoplay: 1,
                rel: 0,
                modestbranding: 1,
                controls: 1,
                playsinline: 1
              });

              // Reset l'état visuel
              iframe.classList.remove('ready');
              iframe.src = '';

              // Charge après peinture
              requestAnimationFrame(()=>{
                iframe.src = `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
              });
            }

            function closePlayer(){
              overlay.classList.remove('open');
              document.body.style.overflow = '';
              iframe.src = '';
              iframe.classList.remove('ready');
            }

            document.getElementById('netflixGrid').addEventListener('click', function(e){
              const card = e.target.closest('.card');
              if(!card) return;
              const id = card.getAttribute('data-ytid');
              if(id) openPlayer(id);
            });

            closeBtn.addEventListener('click', closePlayer);
            overlay.addEventListener('click', (e)=>{ if(e.target === overlay) closePlayer(); });
            document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closePlayer(); });
          })();
        </script></div>
- colonnes:
  - espace: true
---
