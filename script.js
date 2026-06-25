document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. PERSISTENT MUSIC PLAYER
  // ==========================================
  const audio =
    document.getElementById("bg-music") ||
    (() => {
      const a = document.createElement("audio");
      a.id = "bg-music";
      a.loop = true;
      a.innerHTML = `<source src="asset/music.mp3" type="audio/mpeg">`;
      document.body.appendChild(a);
      return a;
    })();

  const musicBtn = document.getElementById("music-btn");
  if (musicBtn) {
    audio.volume = 0.5;

    // Auto-play attempt
    const startMusic = () => {
      if (audio.paused && sessionStorage.getItem("music_playing") !== "false") {
        audio
          .play()
          .then(() => sessionStorage.setItem("music_playing", "true"))
          .catch(() => {});
      }
      document.removeEventListener("click", startMusic);
      document.removeEventListener("touchstart", startMusic);
    };
    document.addEventListener("click", startMusic);
    document.addEventListener("touchstart", startMusic);

    musicBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (audio.paused) {
        audio.play();
        sessionStorage.setItem("music_playing", "true");
        musicBtn.style.opacity = "1";
      } else {
        audio.pause();
        sessionStorage.setItem("music_playing", "false");
        musicBtn.style.opacity = "0.5";
      }
    });
  }

  // ==========================================
  // 2. CORE LOGIC (Ocean Canvas, Bottles, Letters)
  // ==========================================
  let ripples = [];
  let canvas, ctx;
  let animationFrameId;

  const initPageLogic = () => {
    // A. INTERACTIVE WATER CANVAS (Ripples)
    canvas = document.getElementById("water-canvas");
    if (canvas) {
      ctx = canvas.getContext("2d");

      const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resizeCanvas();
      window.addEventListener("resize", resizeCanvas);

      const drawRipples = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < ripples.length; i++) {
          let r = ripples[i];
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();

          r.radius += 1.5;
          r.alpha -= 0.01;
        }

        ripples = ripples.filter((r) => r.alpha > 0);
        animationFrameId = requestAnimationFrame(drawRipples);
      };

      cancelAnimationFrame(animationFrameId);
      drawRipples();

      const addRipple = (e) => {
        const x = e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
        const y = e.type.includes("mouse") ? e.clientY : e.touches[0].clientY;
        ripples.push({ x, y, radius: 0, alpha: 0.6 });
      };

      document.addEventListener("click", addRipple);
      document.addEventListener("touchstart", addRipple, { passive: true });
    }

    // B. BOTTLE INTERACTION (moments.html)
    const bottles = document.querySelectorAll(".glass-bottle");
    bottles.forEach((bottle) => {
      bottle.addEventListener("click", (e) => {
        e.stopPropagation();
        bottles.forEach((b) => {
          if (b !== bottle) b.classList.remove("opened");
        });
        bottle.classList.toggle("opened");
      });
    });

    document.addEventListener("click", () => {
      bottles.forEach((b) => b.classList.remove("opened"));
    });

    // C. TYPING LETTER REVEAL (letter.html)
    const typingTarget = document.getElementById("typing-output");
    if (typingTarget) {
      // ===== TEKS SURAT KAIDEN & ORVEN =====
      const letterText = `Lima bulan bareng kamu. Rasanya waktu cepet banget muter, ya? Dari awal kita mutusin buat mulai perjalanan bareng, sampai di titik ini, nggak ada satu haripun yang aku sesali.

Setiap hari rasanya kaya petualangan baru. Entah itu pas kita lagi seru-seruan main, nge-date random, atau sekadar ngobrol receh dari awal hari sampai malam ketiduran. Kamu selalu punya cara buat bikin aku ketawa dan merasa jadi orang paling beruntung.

Lima bulan ini ngajarin aku kalau cinta itu nggak cuma soal manis-manisnya aja, tapi juga soal gimana kita saling ngerti, saling support, dan sabar ngadepin satu sama lain. Dan kamu adalah partner terbaik buat ngadepin semua itu. Aku ga yakin aku akan bisa ngelewatin semuanya kalau yang di sampingku itu bukan kamu.

Makasih ya udah selalu ada, udah jadi rumah yang paling nyaman, dan udah bikin aku ngerasa dicintai dengan cara yang paling aman, sayang yang paling nyaman. Aku nggak tau bakal seseru apa bulan-bulan kita selanjutnya, tapi aku tau aku mau ngelewatinnya sama kamu.

Happy 5th monthversary, babe! Ayo kita ciptain lebih banyak kenangan seru, tawa yang lebih banyak lagi, dan cinta yang makin tumbuh tiap harinya. I'm so ready for our next chapters!

Promise to get through it together? --Me, Yours Truly.`;
      // =====================================

      let i = 0;
      typingTarget.innerHTML = '<span class="typing-cursor"></span>';
      const cursor = typingTarget.querySelector(".typing-cursor");
      let started = false;

      const typeNext = () => {
        if (i < letterText.length) {
          const char = letterText[i];
          const textNode = document.createTextNode(char);
          typingTarget.insertBefore(textNode, cursor);
          i++;
          const delay = char === "\n" ? 300 : Math.random() * 40 + 20;
          setTimeout(typeNext, delay);
        } else {
          cursor.style.display = "none";
        }
      };

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && !started) {
            started = true;
            setTimeout(typeNext, 500);
            observer.disconnect();
          }
        },
        { threshold: 0.5 },
      );

      const trigger = document.getElementById("letter-trigger");
      if (trigger) observer.observe(trigger);
    }

    // D. TIDE POOL REVEAL (letter.html)
    const poolBoxes = document.querySelectorAll(".pool-ripple-box");
    poolBoxes.forEach((box) => {
      box.addEventListener("click", () => {
        box.classList.add("revealed");
        const d = document.createElement("div");
        d.style.position = "absolute";
        d.style.border = "2px solid white";
        d.style.borderRadius = "50%";
        d.style.width = "10px";
        d.style.height = "10px";
        d.style.top = "50%";
        d.style.left = "50%";
        d.style.transform = "translate(-50%, -50%)";
        d.style.transition = "all 0.8s ease-out";
        d.style.opacity = "1";
        box.appendChild(d);
        setTimeout(() => {
          d.style.width = "200px";
          d.style.height = "200px";
          d.style.opacity = "0";
        }, 10);
        setTimeout(() => d.remove(), 800);
      });
    });

    // E. STARGAZING SCROLL REVEAL (letter.html)
    const starNodes = document.querySelectorAll(".reveal-star");
    const starObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    starNodes.forEach((node) => starObserver.observe(node));
  };

  initPageLogic();

  // ==========================================
  // 3. SEAMLESS SPA ROUTER
  // ==========================================
  const performRouting = async (url) => {
    const transition = document.getElementById("page-transition");
    transition.classList.add("active");

    try {
      const response = await fetch(url);
      const html = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      setTimeout(() => {
        document.title = doc.title;
        const currentApp = document.getElementById("app-content");
        const newApp = doc.getElementById("app-content");

        if (currentApp && newApp) {
          currentApp.innerHTML = newApp.innerHTML;
        }

        history.pushState(null, "", url);
        window.scrollTo(0, 0);

        initPageLogic();
        transition.classList.remove("active");
      }, 500);
    } catch (err) {
      window.location.href = url; // Fallback
    }
  };

  document.body.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-nav]");
    if (link) {
      e.preventDefault();
      performRouting(link.href);
    }
  });

  window.addEventListener("popstate", () =>
    performRouting(window.location.href),
  );
});
