const REDUCED_MOTION_QUERY = window.matchMedia("(prefers-reduced-motion: reduce)");
const MOBILE_NAV_QUERY = window.matchMedia("(max-width: 920px)");

function bindMediaQueryChange(query, callback) {
    if (typeof query.addEventListener === "function") {
        query.addEventListener("change", callback);
        return;
    }

    if (typeof query.addListener === "function") {
        query.addListener(callback);
    }
}

function setCurrentYear() {
    const yearNode = document.querySelector("[data-year]");
    if (yearNode) {
        yearNode.textContent = String(new Date().getFullYear());
    }
}

function initHeader() {
    const header = document.querySelector(".site-header");
    const navShell = header?.querySelector(".nav-shell");
    const toggle = document.getElementById("nav-toggle");
    const menu = document.getElementById("site-menu");

    if (!header || !navShell || !toggle || !menu) {
        return;
    }

    const setMenuState = (isOpen) => {
        menu.classList.toggle("is-open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        document.body.classList.toggle("nav-open", isOpen && MOBILE_NAV_QUERY.matches);
    };

    const closeMenu = () => setMenuState(false);

    const handleScroll = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 16);
    };

    toggle.addEventListener("click", () => {
        setMenuState(!menu.classList.contains("is-open"));
    });

    menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            if (MOBILE_NAV_QUERY.matches) {
                closeMenu();
            }
        });
    });

    document.addEventListener("click", (event) => {
        if (!MOBILE_NAV_QUERY.matches || !menu.classList.contains("is-open")) {
            return;
        }

        if (navShell.contains(event.target)) {
            return;
        }

        closeMenu();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    bindMediaQueryChange(MOBILE_NAV_QUERY, () => {
        if (!MOBILE_NAV_QUERY.matches) {
            closeMenu();
        }
    });

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    closeMenu();
}

function initSmoothScroll() {
    const header = document.querySelector(".site-header");
    if (!header) {
        return;
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
            const targetId = anchor.getAttribute("href");
            if (!targetId || !/^#[A-Za-z][\w-]*$/.test(targetId)) {
                return;
            }

            const target = document.getElementById(targetId.slice(1));
            if (!target) {
                return;
            }

            event.preventDefault();

            const offset = header.offsetHeight + 14;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;

            window.scrollTo({
                top,
                behavior: REDUCED_MOTION_QUERY.matches ? "auto" : "smooth"
            });

            if (history.replaceState) {
                history.replaceState(null, "", targetId);
            }
        });
    });
}

function initRevealAnimations() {
    const revealNodes = document.querySelectorAll(".reveal");
    if (!revealNodes.length) {
        return;
    }

    if (REDUCED_MOTION_QUERY.matches || !("IntersectionObserver" in window)) {
        revealNodes.forEach((node) => node.classList.add("is-visible"));
        return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
        });
    }, {
        threshold: 0.14,
        rootMargin: "0px 0px -10% 0px"
    });

    revealNodes.forEach((node) => observer.observe(node));
}

function initServiceDetails() {
    document.querySelectorAll(".service-card").forEach((card) => {
        const trigger = card.querySelector(".service-trigger");
        if (!trigger) {
            return;
        }

        trigger.addEventListener("click", () => {
            const isOpen = card.classList.toggle("is-open");
            trigger.setAttribute("aria-expanded", String(isOpen));
        });
    });
}

function initContactForm() {
    const form = document.getElementById("contact-form");
    const submitButton = document.getElementById("submit-btn");
    const statusNode = document.getElementById("form-status");

    if (!form || !submitButton || !statusNode) {
        return;
    }

    const defaultButtonText = submitButton.textContent;
    let hideStatusTimer = null;

    const showStatus = (message, state) => {
        statusNode.textContent = message;
        statusNode.className = `form-status ${state} is-visible`;

        if (hideStatusTimer) {
            window.clearTimeout(hideStatusTimer);
        }

        hideStatusTimer = window.setTimeout(() => {
            statusNode.classList.remove("is-visible");
        }, 10000);
    };

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData(form);
        const clip = (value, max) => String(value || "").trim().slice(0, max);
        const allowedProjects = new Set([
            "AI Pipeline Development",
            "MCP Server Integration",
            "LLM Training & Fine-Tuning",
            "Computer Vision System",
            "Edge AI / IoT Deployment",
            "AI Strategy Consultation",
            "Other"
        ]);
        const project = clip(formData.get("project"), 80);
        if (clip(formData.get("_gotcha"), 200)) {
            form.reset();
            showStatus("Message sent successfully. We will get back to you within 24 hours.", "is-success");
            return;
        }
        if (!allowedProjects.has(project)) {
            showStatus("Choose a project type from the list, then send the message again.", "is-error");
            return;
        }

        const payload = {
            name: clip(formData.get("name"), 120),
            email: clip(formData.get("email"), 254),
            company: clip(formData.get("company"), 160) || "Not specified",
            project,
            message: clip(formData.get("message"), 4000),
            _gotcha: ""
        };

        const action = form.getAttribute("action") || "";
        if (action !== "https://formspree.io/f/xeozyrwa") {
            showStatus("This form is not available. Email info@gerdsen.ai instead.", "is-error");
            return;
        }

        submitButton.disabled = true;
        submitButton.setAttribute("aria-busy", "true");
        submitButton.textContent = "Sending Message...";

        try {
            const response = await fetch(action, {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Form submission failed");
            }

            form.reset();
            showStatus("Message sent successfully. We will get back to you within 24 hours.", "is-success");
        } catch (error) {
            showStatus(
                "Sorry, there was an error sending your message. Please try again or email info@gerdsen.ai.",
                "is-error"
            );
        } finally {
            submitButton.disabled = false;
            submitButton.removeAttribute("aria-busy");
            submitButton.textContent = defaultButtonText;
        }
    });
}

function initParticles() {
    const canvas = document.getElementById("particle-field");
    if (!canvas) {
        return;
    }

    const context = canvas.getContext("2d");
    const particles = [];
    let animationFrame = 0;
    let running = false;
    let width = 0;
    let height = 0;

    const resize = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.offsetWidth;
        height = canvas.offsetHeight;
        canvas.width = Math.floor(width * ratio);
        canvas.height = Math.floor(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);

        const targetCount = Math.max(34, Math.min(88, Math.floor(width / 22)));
        particles.length = 0;

        for (let index = 0; index < targetCount; index += 1) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.8 + 0.6,
                alpha: Math.random() * 0.55 + 0.2,
                drift: Math.random() * 0.22 + 0.08,
                hue: Math.random() > 0.82 ? 198 : 37
            });
        }
    };

    const stop = () => {
        running = false;
        window.cancelAnimationFrame(animationFrame);
    };

    const frame = () => {
        if (!running) {
            return;
        }

        context.clearRect(0, 0, width, height);

        particles.forEach((particle) => {
            particle.y -= particle.drift;
            particle.x += Math.sin((particle.y + particle.radius) * 0.012) * 0.12;

            if (particle.y < -8) {
                particle.y = height + 8;
                particle.x = Math.random() * width;
            }

            context.beginPath();
            context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            context.fillStyle = particle.hue === 37
                ? `rgba(255, 157, 0, ${particle.alpha})`
                : `rgba(103, 190, 255, ${particle.alpha * 0.5})`;
            context.fill();
        });

        animationFrame = window.requestAnimationFrame(frame);
    };

    const start = () => {
        if (document.hidden || REDUCED_MOTION_QUERY.matches) {
            stop();
            return;
        }

        if (running) {
            return;
        }

        running = true;
        frame();
    };

    window.addEventListener("resize", resize);
    resize();
    document.addEventListener("visibilitychange", start);
    bindMediaQueryChange(REDUCED_MOTION_QUERY, start);
    start();
}

function initDirectMail() {
    const link = document.getElementById("direct-mail");
    if (!link) {
        return;
    }

    const address = ["info", "gerdsen.ai"].join("@");
    link.textContent = address;
    link.setAttribute("href", `mailto:${address}`);
}

document.addEventListener("DOMContentLoaded", () => {
    setCurrentYear();
    initHeader();
    initSmoothScroll();
    initRevealAnimations();
    initServiceDetails();
    initContactForm();
    initDirectMail();
    initParticles();
    initMediaPower();
});

function initMediaPower() {
    const videos = Array.from(document.querySelectorAll("video"));
    if (!videos.length) {
        return;
    }

    const apply = () => {
        const shouldPause = document.hidden || REDUCED_MOTION_QUERY.matches;
        videos.forEach((video) => {
            if (shouldPause) {
                video.pause();
                video.removeAttribute("autoplay");
                return;
            }

            const playAttempt = video.play();
            if (playAttempt && typeof playAttempt.catch === "function") {
                playAttempt.catch(() => {});
            }
        });
    };

    bindMediaQueryChange(REDUCED_MOTION_QUERY, apply);
    document.addEventListener("visibilitychange", apply);
    apply();
}
