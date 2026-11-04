
document.addEventListener("DOMContentLoaded", function () {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const year = document.getElementById("year");

  const contactForm = document.getElementById("contactForm");
  const messageInput = document.getElementById("message");
  const messageCount = document.getElementById("messageCount");
  const submitButton = document.getElementById("submitButton");
  const buttonText = document.getElementById("buttonText");
  const formStatus = document.getElementById("formStatus");

  // Set the current year in the footer
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Mobile navigation
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      navLinks.classList.toggle("active");

      const isOpen = navLinks.classList.contains("active");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );
      menuToggle.textContent = isOpen ? "×" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
        menuToggle.textContent = "☰";
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 700) {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
        menuToggle.textContent = "☰";
      }
    });
  }

  // Update message character counter
  if (messageInput && messageCount) {
    messageInput.addEventListener("input", function () {
      messageCount.textContent = messageInput.value.length;
    });
  }

  function showStatus(message, type) {
    formStatus.textContent = message;
    formStatus.className = "form-status " + type;
  }

  // Submit contact message to the Node.js backend
  if (contactForm) {
    contactForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const topic = document.getElementById("topic").value;
      const message = messageInput.value.trim();

      if (name.length < 2) {
        showStatus("Please enter your name.", "error");
        document.getElementById("name").focus();
        return;
      }

      if (!email || !document.getElementById("email").checkValidity()) {
        showStatus("Please enter a valid email address.", "error");
        document.getElementById("email").focus();
        return;
      }

      if (!topic) {
        showStatus("Please select a topic for your message.", "error");
        document.getElementById("topic").focus();
        return;
      }

      if (message.length < 5) {
        showStatus("Please enter a message with at least 5 characters.", "error");
        messageInput.focus();
        return;
      }

      const formData = {
        name: name,
        email: email,
        topic: topic,
        message: message
      };

      submitButton.disabled = true;
      buttonText.textContent = "Sending...";
      formStatus.className = "form-status";
      formStatus.textContent = "";

      try {
        const response = await fetch("/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Could not send your message.");
        }

        showStatus(
          "Thank you! Your message has been sent. We’ll get back to you by email.",
          "success"
        );

        contactForm.reset();

        if (messageCount) {
          messageCount.textContent = "0";
        }
      } catch (error) {
        console.error("Contact form error:", error);

        showStatus(
          error.message || "We couldn't send your message. Please try again.",
          "error"
        );
      } finally {
        submitButton.disabled = false;
        buttonText.textContent = "Send Message";
      }
    });
  }
});
