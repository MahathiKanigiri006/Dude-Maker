import "./LandingPage.css";

function LandingPage() {
  return (
    <div className="landing-page">

      {/* Navbar */}
      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">D</span>
          <span>Dude Maker</span>
        </div>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </nav>

        <div className="nav-actions">
          <button className="login-btn">Log In</button>
          <button className="signup-btn">Get Started</button>
        </div>
      </header>

      {/* Hero Section */}
      <main id="home" className="hero-section">

        <div className="hero-content">
          <div className="hero-badge">
            ✦ Find. Connect. Make Friends.
          </div>

          <h1>
            Meet New People
            <br />
            <span>Make New Dudes.</span>
          </h1>

          <p>
            Discover amazing people around you, connect with like-minded
            friends, and build meaningful friendships wherever you go.
          </p>

          <div className="hero-buttons">
            <button className="primary-btn">
              Create Your Profile
              <span>→</span>
            </button>

            <button className="secondary-btn">
              Explore Nearby
            </button>
          </div>

          <div className="hero-info">
            <div className="info-item">
              <strong>5–10 km</strong>
              <span>Discovery Radius</span>
            </div>

            <div className="info-divider"></div>

            <div className="info-item">
              <strong>Safe</strong>
              <span>Privacy Focused</span>
            </div>

            <div className="info-divider"></div>

            <div className="info-item">
              <strong>1 : 1</strong>
              <span>Direct Messaging</span>
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="hero-visual">

          <div className="glow glow-one"></div>
          <div className="glow glow-two"></div>

          <div className="floating-card card-one">
            <div className="mini-avatar avatar-one">A</div>
            <div>
              <strong>Alex</strong>
              <span>2.4 km away</span>
            </div>
          </div>

          <div className="floating-card card-two">
            <div className="mini-avatar avatar-two">S</div>
            <div>
              <strong>Sarah</strong>
              <span>3.1 km away</span>
            </div>
          </div>

          <div className="main-circle">
            <div className="circle-inner">
              <div className="people-icon">
                <span>☺</span>
                <span>☺</span>
                <span>☺</span>
              </div>

              <div className="location-dot">
                <span>●</span>
              </div>
            </div>
          </div>

          <div className="floating-card card-three">
            <div className="mini-avatar avatar-three">R</div>
            <div>
              <strong>Riya</strong>
              <span>4.7 km away</span>
            </div>
          </div>

        </div>
      </main>

      {/* How It Works */}
      <section id="how-it-works" className="how-section">

        <div className="section-heading">
          <span>HOW IT WORKS</span>
          <h2>Friendships are just a few steps away.</h2>
          <p>
            Dude Maker makes it simple to discover people nearby and start
            building genuine connections.
          </p>
        </div>

        <div className="steps-container">

          <div className="step-card">
            <div className="step-number">01</div>
            <div className="step-icon">👤</div>
            <h3>Create Your Profile</h3>
            <p>
              Tell the community a little about yourself and create your
              unique Dude Maker profile.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <div className="step-icon">⌖</div>
            <h3>Discover Nearby</h3>
            <p>
              Find people around you based on your selected discovery
              radius without revealing exact locations.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <div className="step-icon">💬</div>
            <h3>Start Connecting</h3>
            <p>
              View profiles, send messages, and turn nearby connections
              into meaningful friendships.
            </p>
          </div>

        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about-section">

        <div className="about-content">
          <span>WHY DUDE MAKER?</span>

          <h2>
            Your next great friendship
            <br />
            could be <em>nearby.</em>
          </h2>

          <p>
            Dude Maker is designed to make discovering and connecting with
            people around you simple, safe, and enjoyable.
          </p>

          <div className="feature-list">
            <div>
              <span>✓</span>
              <p>Discover people within your chosen radius</p>
            </div>

            <div>
              <span>✓</span>
              <p>See distance and travel information</p>
            </div>

            <div>
              <span>✓</span>
              <p>Your exact location stays private</p>
            </div>

            <div>
              <span>✓</span>
              <p>Connect through direct one-to-one messaging</p>
            </div>
          </div>
        </div>

        <div className="about-card">
          <div className="about-card-circle">
            <span>✦</span>
          </div>

          <h3>Find Your People</h3>

          <p>
            Explore. Connect. Chat.
            <br />
            Make friendships that matter.
          </p>

          <button>Get Started →</button>
        </div>

      </section>

      {/* CTA */}
      <section className="cta-section">
        <div>
          <span>READY TO CONNECT?</span>
          <h2>Start making new connections today.</h2>
          <p>
            Create your Dude Maker profile and discover people around you.
          </p>
        </div>

        <button className="cta-button">
          Join Dude Maker →
        </button>
      </section>

      {/* Footer */}
      <footer className="footer">

        <div className="footer-logo">
          <span className="logo-icon">D</span>
          <span>Dude Maker</span>
        </div>

        <p>Find people. Build connections. Make friendships.</p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
          <a href="#privacy">Privacy</a>
        </div>

        <div className="copyright">
          © 2026 Dude Maker. All rights reserved.
        </div>

      </footer>

    </div>
  );
}

export default LandingPage;
