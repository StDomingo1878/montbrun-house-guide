import ReactMarkdown from "react-markdown";
import { useEffect, useState } from "react";
import HomeCard from "../components/HomeCard";
import { sectionGroups } from "../data/guideContent";

const allSections = sectionGroups.flatMap((group) => group.sections);
const sequenceSections = allSections.filter(
  section => section.includeInSequence !== false
)

function getSectionFromHash() {
  const sectionId = window.location.hash.replace("#", "");

  if (!sectionId) {
    return null;
  }

  return allSections.find((section) => section.id === sectionId) || null;
}

function Home() {
  const [activeSection, setActiveSection] = useState(getSectionFromHash);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showPinDialog, setShowPinDialog] = useState(false);
const [pendingSection, setPendingSection] = useState(null);
const [enteredPin, setEnteredPin] = useState("");
const OWNER_PIN = "1878";

const activeSectionIndex = activeSection
  ? sequenceSections.findIndex(
      (section) => section.id === activeSection.id
    )
  : -1;

const nextSection =
  activeSectionIndex >= 0 &&
  activeSectionIndex < sequenceSections.length - 1
    ? sequenceSections[activeSectionIndex + 1]
    : null;
const openSection = (section) => {

  if (section.protected) {
    setPendingSection(section);
    setEnteredPin("");
    setShowPinDialog(true);
    return;
  }

  setActiveSection(section);

  window.history.pushState(
    { sectionId: section.id },
    "",
    `#${section.id}`
  );

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
};
const unlockSection = () => {

  if (enteredPin !== OWNER_PIN) {
    alert("Incorrect PIN");
    return;
  }

  setShowPinDialog(false);

  setActiveSection(pendingSection);

  window.history.pushState(
    { sectionId: pendingSection.id },
    "",
    `#${pendingSection.id}`
  );

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
};

  const goHome = () => {
    setActiveSection(null);

    window.history.pushState(
      {},
      "",
      window.location.pathname
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const installApp = async () => {
    if (!installPrompt) {
      return;
    }

    installPrompt.prompt();

    const choice = await installPrompt.userChoice;

    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setActiveSection(getSectionFromHash());

      window.scrollTo({
        top: 0
      });
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt
    );

    window.addEventListener(
      "appinstalled",
      handleAppInstalled
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );

      window.removeEventListener(
        "appinstalled",
        handleAppInstalled
      );
    };
  }, []);

  if (activeSection) {
    return (
      <main className="section-page">
        <button
          className="back-button"
          onClick={goHome}
        >
          🏠 Home
        </button>

        <header className="section-header">
          <div
            className="section-hero-image"
            style={{
              backgroundImage: `url(${activeSection.image})`
            }}
          />

          <div className="section-icon">
            {activeSection.icon}
          </div>

          <h1>{activeSection.title}</h1>
          <p>{activeSection.subtitle}</p>
        </header>

        <section className="item-list">
          {activeSection.items.map((item) => (
            <article
              className="guide-item"
              key={item.title}
            >
              <h2>
                {item.icon && (
                  <span className="guide-item-icon">
                    {item.icon}
                  </span>
                )}

                {item.title}
              </h2>

              {item.image && (
                <img
                  className="guide-item-image"
                  src={item.image}
                  alt={item.imageAlt || item.title}
                  loading="lazy"
                />
              )}

              <div className="markdown">
                <ReactMarkdown>
                  {item.text}
                </ReactMarkdown>
              </div>

              {item.video && (
                <video
                  className="guide-video"
                  controls
                  preload="metadata"
                >
                  <source
                    src={item.video}
                    type="video/mp4"
                  />

                  Your browser does not support the video tag.
                </video>
              )}

              {item.actions && (
                <div className="guide-actions">
                  {item.actions.map((action) => (
                    <a
                      className="guide-action"
                      href={action.url}
                      key={action.label}
                      target={
                        action.url.startsWith("http")
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        action.url.startsWith("http")
                          ? "noreferrer"
                          : undefined
                      }
                    >
                      {action.label}
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </section>
<section className="section-footer">
{activeSection.exploreMore?.enabled && (
  <section className="next-section">
    <p className="next-section-label">
      Explore more
    </p>

    <button
      className="next-section-button"
      onClick={() =>
        openSection(
          allSections.find(
            section =>
              section.id === activeSection.exploreMore.sectionId
          )
        )
      }
    >
      <span className="next-section-icon">
        {activeSection.exploreMore.icon}
      </span>

      <span className="next-section-text">
        <strong>{activeSection.exploreMore.title}</strong>
        <small>{activeSection.exploreMore.description}</small>
      </span>

      <span className="next-section-arrow">
        →
      </span>
    </button>
  </section>
)}
        {nextSection && (
          <section className="next-section">
            <p className="next-section-label">
              Up next
            </p>

            <button
              className="next-section-button"
              onClick={() => openSection(nextSection)}
            >
              <span className="next-section-icon">
                {nextSection.icon}
              </span>

              <span className="next-section-text">
                <strong>{nextSection.title}</strong>
                <small>{nextSection.subtitle}</small>
              </span>

              <span className="next-section-arrow">
                →
              </span>
            </button>
          </section>
        )}
        </section>
        
      </main>
    );
  }

  return (
    <main className="home-page">
      <section className="hero">
        <p className="eyebrow">
          Welcome to
        </p>

        <h1>
          Montbrun des Corbieres
          <br />
          and Our House
        </h1>
      </section>

      <section className="intro-card">
        <h2>Make yourself at home</h2>
        <h2>
          This is your guide to the house and the local area
        </h2>
      </section>

      <div className="offline-badge">
        📱 This guide works offline. On your first visit,
        videos may take a minute or two to download over Wi-Fi.
      </div>

      {installPrompt && (
        <button
          className="install-button"
          onClick={installApp}
        >
          📲 Install Montbrun Companion
        </button>
      )}

 {sectionGroups.map((group) => (
  <section
    className="home-group"
    key={group.id}
  >
    <div className="group-header">
      <div className="group-icon">
        {group.icon}
      </div>

      <div>
        <h2>{group.title}</h2>
        <p>{group.subtitle}</p>
      </div>
    </div>

    <div className="home-grid">
      {group.sections
        .filter((section) => section.showOnHome !== false)
        .map((section) => (
          <HomeCard
            key={section.id}
            icon={section.icon}
            title={section.title}
            subtitle={section.subtitle}
            onClick={() => openSection(section)}
          />
        ))}
    </div>
  </section>
))}

      {showPinDialog && (
        <div className="pin-overlay">
          <div className="pin-dialog">

            <h2>🏠 Home Hub</h2>

            <p>
              This section contains information intended for the owners of the house.
            </p>

            <input
              type="password"
              placeholder="Enter PIN"
              value={enteredPin}
              onChange={(e) => setEnteredPin(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  unlockSection();
                }
              }}
              autoFocus
            />

            <div className="pin-buttons">
              <button
                className="pin-cancel"
                onClick={() => setShowPinDialog(false)}
              >
                Cancel
              </button>

              <button
                className="pin-unlock"
                onClick={unlockSection}
              >
                Unlock
              </button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}

export default Home;