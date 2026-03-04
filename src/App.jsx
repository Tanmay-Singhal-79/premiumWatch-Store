import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from '@studio-freight/lenis';
import watchSecondVd from './assets/watch-second-vd.mp4';
import DomeGallery from './DomeGallery';
import './index.css';

const WATCH_IMAGES = [
  { src: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800&auto=format&fit=crop", alt: "Classic Masterpiece" },
  { src: "/watch-frames/frame_0192.png", alt: "Mechanical Skeleton" },
  { src: "/watch-frames/frame_0090.png", alt: "Exploded View" },
  { src: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?q=80&w=800&auto=format&fit=crop", alt: "Rolex Heritage" },
  { src: "/watch-frames/frame_0160.png", alt: "Tourbillon Detail" },
  { src: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=800&auto=format&fit=crop", alt: "Watch Internals" },
  { src: "https://images.unsplash.com/photo-1587925358603-c2eea5305bbc?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8d3Jpc3R3YXRjaHxlbnwwfHwwfHx8MA%3D%3D", alt: "Luxury Dial" }
];

gsap.registerPlugin(ScrollTrigger);

function App() {
  const containerRef = useRef(null);
  const sequenceContainerRef = useRef(null);
  const canvasRef = useRef(null);
  const philosophyRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    // Initialize Lenis for Smooth Scrolling
    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(lenis.raf);
    };
  }, []);

  useGSAP(() => {
    // Canvas Image Sequence Setup
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const frameCount = 192;
    const currentFrame = (index) =>
      `/watch-frames/frame_${index.toString().padStart(4, '0')}.png`;

    const images = [];
    const frames = { frame: 1 };
    let imagesLoaded = 0;

    function render() {
      if (!images[frames.frame - 1]) return;
      const img = images[frames.frame - 1];
      if (img.complete && img.naturalHeight !== 0 && canvas.width > 0) {
        const hRatio = canvas.width / img.width;
        const vRatio = canvas.height / img.height;
        const ratio = Math.max(hRatio, vRatio);
        const centerShift_x = (canvas.width - img.width * ratio) / 2;
        const centerShift_y = (canvas.height - img.height * ratio) / 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Draw luxury black background
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(
          img,
          0,
          0,
          img.width,
          img.height,
          centerShift_x,
          centerShift_y,
          img.width * ratio,
          img.height * ratio
        );
      }
    }

    function resizeCanvas() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      render();
    }

    window.addEventListener('resize', resizeCanvas);

    // Load all frames
    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.src = currentFrame(i);
      img.onload = () => {
        imagesLoaded++;
        if (imagesLoaded === 1) {
          resizeCanvas();
        }
      };
      images.push(img);
    }

    // Cinematic Scroll Sequence Animation
    let sequenceTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: sequenceContainerRef.current,
        start: 'top top',
        end: '+=500%',
        scrub: 1.5,
        pin: true,
      },
    });

    sequenceTimeline.to(frames, {
      frame: frameCount,
      snap: 'frame',
      ease: 'none',
      onUpdate: render,
    });

    // Fade out hero content and scroll indicator once user starts scrolling
    gsap.to(['.hero-content', '.scroll-indicator'], {
      scrollTrigger: {
        trigger: sequenceContainerRef.current,
        start: 'top top',
        end: '10% top',
        scrub: 1.5,
      },
      opacity: 0,
      y: -150,
      ease: 'power2.inOut',
    });

    // Animate navbar blur
    gsap.to('.navbar', {
      scrollTrigger: {
        trigger: document.body,
        start: '50px top',
        end: '150px top',
        scrub: 1,
      },
      backgroundColor: 'rgba(5, 5, 5, 0.85)',
      backdropFilter: 'blur(15px)',
      padding: '1.5rem 5%',
    });

    // Parallax Section
    gsap.to('.parallax-image img', {
      y: '25%',
      ease: 'none',
      scrollTrigger: {
        trigger: '.heritage-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });

    // Play/Pause Philosophy background video automatically based on scroll visibility
    if (philosophyRef.current && videoRef.current) {
      ScrollTrigger.create({
        trigger: philosophyRef.current,
        start: 'top bottom', // Start when section enters viewport from bottom
        end: 'bottom top',   // End when section leaves viewport from top
        onEnter: () => videoRef.current.play(),
        onLeave: () => videoRef.current.pause(),
        onEnterBack: () => videoRef.current.play(),
        onLeaveBack: () => videoRef.current.pause(),
      });
    }

    // Reveal Elements Animation (Fade up on scroll)
    const revealElements = gsap.utils.toArray(
      '.section-title, .section-text, .feature-item, .watch-card, .emotional-statement, .testimonial-card'
    );

    revealElements.forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
        },
        opacity: 0,
        y: 40,
        duration: 1.2,
        ease: 'power3.out',
      });
    });

    return () => window.removeEventListener('resize', resizeCanvas);
  }, { scope: containerRef });

  return (
    <div ref={containerRef}>
      <nav className="navbar">
        <div className="logo">Eternique</div>
        <div className="nav-links">
          <a href="#">Products</a>
          <a href="#">Accessories</a>
          <a href="#">Contact</a>
        </div>
      </nav>

      {/* Sequence Container */}
      <div className="sequence-container" ref={sequenceContainerRef}>
        <canvas id="watch-canvas" ref={canvasRef}></canvas>

        <div className="hero-content">
          <div className="hero-left">
            <h1 className="hero-title">
              Luxury That <span>Transcends</span> Time
            </h1>
            <p className="hero-desc">
              Experience unparalleled craftsmanship and legacy. A masterpiece
              born from mechanical perfection and artistic devotion.
            </p>
            <a href="#" className="cta-btn primary-cta">
              Explore Us
            </a>
          </div>
          <div className="hero-right">
            <div className="feature-card">
              <div className="card-title">Excellence in Motion</div>
              <div className="card-subtitle">Precision uncompromised.</div>
            </div>
            <div className="feature-card bottom-card">
              <div className="card-title">
                Where Every Second Becomes a Legacy
              </div>
            </div>
          </div>
        </div>

        <div className="scroll-indicator">
          <span>Scroll</span>
          <div className="line"></div>
        </div>
      </div>

      <main className="main-content">
        {/* SECTION 1 — BRAND HERITAGE */}
        <section className="section heritage-section">
          <div className="container heritage-container">
            <div className="heritage-content-wrapper">
              <div className="heritage-badge"><span>Est. 1928</span></div>
              <h2 className="section-title">A Legacy <br />Forged In Time</h2>
              <div className="heritage-text-block">
                <p className="section-text">
                  For over a century, our master watchmakers have pushed the
                  boundaries of horology. Each timepiece is not just an instrument
                  for measuring time, but a testament to human ingenuity and an
                  enduring legacy passed down through generations.
                </p>
                <p className="section-text highlight-text">
                  True luxury resides in the details that most will never see.
                </p>
                <div className="signature-wrap">
                  <div className="signature">Eternique Founder</div>
                  <div className="signature-line"></div>
                </div>
              </div>
            </div>
            <div className="heritage-image-wrapper">
              <div className="parallax-image main-heritage-img">
                <img
                  src="https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=1200&auto=format&fit=crop"
                  alt="Watch Heritage Mechanics"
                />
              </div>
              
            </div>
          </div>
        </section>

        {/* SECTION 2 — CRAFTSMANSHIP */}
        <section className="section craftsmanship-section dark-bg">
          <div className="container center-text">
            <h2 className="section-title text-center">Mastery of Mechanics</h2>
            <div className="features-grid">
              <div className="feature-item">
                <h3 className="feature-title">Precision Engineering</h3>
                <p className="feature-text">
                  Assembled with microscopic accuracy, our movements beat at
                  extraordinary frequencies, delivering flawless timekeeping.
                </p>
              </div>
              <div className="feature-item">
                <h3 className="feature-title">Handcrafted Excellence</h3>
                <p className="feature-text">
                  Polished, beveled, and finished by the hands of artisans. No
                  machines can replicate the human touch.
                </p>
              </div>
              <div className="feature-item">
                <h3 className="feature-title">Timeless Design</h3>
                <p className="feature-text">
                  A harmonious convergence of rose gold and sapphire crystal.
                  Designed for the ages, enduring trends.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 — COLLECTION DOME */}
        <section className="section collection-dome-section" style={{ padding: '0', background: '#000', overflow: 'hidden', position: 'relative' }}>
          <div style={{ padding: '1rem 5% 0', textAlign: 'center', position: 'relative', zIndex: '40' }}>
            <h2 className="section-title" style={{ fontSize: '3.5rem', margin: 0 }}>
              The Collection
            </h2>
            <p className="section-text mx-auto" style={{ marginTop: '1px', marginBottom: "2px" }}>
              Drag to explore our masterpieces. Tap to reveal intricacies.
            </p>
          </div>
          <div style={{ width: '100vw', height: '85vh', position: 'relative' }}>
            <DomeGallery
              images={WATCH_IMAGES}
              fit={0.9}
              minRadius={800}
              maxVerticalRotationDeg={0}
              segments={34}
              dragDampening={2}
              grayscale={true}
            />
          </div>
        </section>

        {/* SECTION 4 — PHILOSOPHY */}
        <section className="section philosophy-section full-center" ref={philosophyRef}>
          <video
            ref={videoRef}
            src={watchSecondVd}
            className="philosophy-video"
            loop
            muted
            playsInline
          ></video>
          <div className="philosophy-overlay"></div>
          <h2 className="emotional-statement">
            Time Is Not Measured.
            <br />
            It Is Experienced.
          </h2>
        </section>

        {/* SECTION 5 — TESTIMONIALS */}
        <section className="section testimonials-section">
          <div className="container container-small">
            <h2
              className="section-title text-center"
              style={{ marginBottom: '4rem' }}
            >
              Voices of Prestige
            </h2>
            <div className="testimonials-slider">
              <div className="testimonial-card glassmorphism">
                <p className="testimonial-quote">
                  "Owning an Eternique is holding a piece of history. The
                  craftsmanship is beyond anything I've seen in haute
                  horlogerie. It commands respect."
                </p>
                <p className="testimonial-author">— Arthur S., Switzerland</p>
              </div>
              <div className="testimonial-card glassmorphism">
                <p className="testimonial-quote">
                  "The exploded view of the dial mesmerizes me every time. It's
                  truly excellence in motion. A legacy on the wrist."
                </p>
                <p className="testimonial-author">— Elena R., Monaco</p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6 — ART OF SKELETONIZATION */}
        <section className="section skeleton-section">
          <div className="container">
            <div className="skeleton-grid">
              <div className="skeleton-text-col">
                <h2 className="section-title">The Art of Skeletonization</h2>
                <p className="section-text" style={{ marginBottom: "2rem" }}>
                  Stripping away everything but the essential. Our skeletonized movements are a daring display of transparency, where empty space becomes as vital as the 18-karat rose gold itself. Every bridge is hand-chamfered, revealing the beating heart of horological mastery within.
                </p>
                <a href="#" className="cta-btn secondary-cta" style={{ borderColor: "var(--accent)" }}>
                  Explore Our Movements
                </a>
              </div>
              <div className="skeleton-img-col">
                <div className="skeleton-card card-tall">
                  <img src="https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800&auto=format&fit=crop" alt="Mechanical Movement" />
                </div>
                <div className="skeleton-card card-wide">
                  <img src="https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8d3Jpc3R3YXRjaHxlbnwwfHwwfHx8MA%3D%3D" alt="Watch Gears" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="section final-cta-section full-center">
          <h2 className="final-statement">A Watch For Those Who Define Time</h2>
          <a href="#" className="cta-btn secondary-cta mt-4">
            Discover Eternique
          </a>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer-content">
          <div className="footer-logo">Eternique</div>
          <div className="footer-links">
            <a href="#">Products</a>
            <a href="#">Heritage</a>
            <a href="#">Craftsmanship</a>
            <a href="#">Contact</a>
            <a href="#">Instagram</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 Eternique Haute Horlogerie. All Rights Reserved.</p>
        </div>
      </footer>
    </div >
  );
}

export default App;
