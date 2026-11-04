
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const favoriteButton = document.getElementById("favoriteButton");
const shareButton = document.getElementById("shareButton");
const contactForm = document.getElementById("contactForm");

// Mobile navigation
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");

  menuToggle.textContent = isOpen ? "✕" : "☰";
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation"
  );
});

// Close menu after selecting a link
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Save to favorites (demo interaction)
favoriteButton.addEventListener("click", () => {
  const isSaved = favoriteButton.classList.toggle("saved");

  favoriteButton.textContent = isSaved ? "♥ Saved" : "♡ Save";
});

// Share property
shareButton.addEventListener("click", async () => {
  const shareData = {
    title: "Modern Family House | HavenHub",
    text: "Check out this Modern Family House in Ruiru.",
    url: window.location.href
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareData.url);
      shareButton.textContent = "✓ Copied!";
    } else {
      alert("Copy this page's URL to share the listing.");
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      alert("Unable to share this listing.");
    }
  }
});

// Demo enquiry form
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();

  alert(
    `Thank you, ${name}! Your enquiry has been recorded for this demo.`
  );

  contactForm.reset();
});