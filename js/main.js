"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("[data-header]");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 30);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  menuToggle?.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menuToggle.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.classList.toggle("menu-open", open);
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle?.classList.remove("active");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }));

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(item => item.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    revealItems.forEach(item => revealObserver.observe(item));
  }

  document.querySelectorAll("[data-tabs]").forEach(tabs => {
    const buttons = tabs.querySelectorAll("[data-tab]");
    const panels = tabs.querySelectorAll("[data-panel]");
    buttons.forEach(button => button.addEventListener("click", () => {
      buttons.forEach(item => item.setAttribute("aria-selected", String(item === button)));
      panels.forEach(panel => {
        const active = panel.dataset.panel === button.dataset.tab;
        panel.classList.toggle("active", active);
        panel.hidden = !active;
      });
    }));
  });

  document.querySelectorAll(".faq-item button").forEach(button => {
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      button.nextElementSibling.hidden = expanded;
    });
  });

  document.querySelectorAll("[data-about-toggle]").forEach(button => {
    button.addEventListener("click", () => {
      const extra = button.previousElementSibling;
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      button.textContent = expanded ? "Ler mais" : "Ler menos";
      extra.classList.toggle("expanded", !expanded);
    });
  });

  const counter = document.querySelector("[data-counter]");
  if (counter && !reducedMotion) {
    let started = false;
    const animate = () => {
      if (started) return;
      started = true;
      let value = 0;
      const timer = setInterval(() => {
        value += 1;
        counter.textContent = `${value}+`;
        if (value >= 10) clearInterval(timer);
      }, 90);
    };
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { animate(); observer.disconnect(); }
    });
    observer.observe(counter);
  }

  const filterButtons = document.querySelectorAll("[data-filter]");
  const galleryItems = document.querySelectorAll(".gallery-item");
  filterButtons.forEach(button => button.addEventListener("click", () => {
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    galleryItems.forEach(item => item.classList.toggle("hidden", button.dataset.filter !== "todos" && !item.dataset.category.split(" ").includes(button.dataset.filter)));
  }));

  const lightbox = document.querySelector(".lightbox");
  if (lightbox) {
    const visibleItems = () => [...galleryItems].filter(item => !item.classList.contains("hidden"));
    let current = 0;
    const show = index => {
      const items = visibleItems();
      current = (index + items.length) % items.length;
      const item = items[current];
      const image = lightbox.querySelector("img");
      image.src = item.dataset.src;
      image.alt = item.querySelector("img").alt;
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      lightbox.querySelector(".lightbox-close").focus();
    };
    galleryItems.forEach(item => item.addEventListener("click", () => {
      const items = visibleItems();
      show(items.indexOf(item));
    }));
    const close = () => { lightbox.hidden = true; document.body.style.overflow = ""; };
    lightbox.querySelector(".lightbox-close").addEventListener("click", close);
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));
    lightbox.addEventListener("click", event => { if (event.target === lightbox) close(); });
    document.addEventListener("keydown", event => {
      if (lightbox.hidden) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") show(current - 1);
      if (event.key === "ArrowRight") show(current + 1);
    });
  }

  const form = document.querySelector("#orcamento-form");
  if (form) {
    const steps = [...form.querySelectorAll("[data-step]")];
    const next = form.querySelector("[data-next]");
    const prev = form.querySelector("[data-prev]");
    const progress = document.querySelector("[data-progress]");
    const progressLabel = document.querySelector("[data-progress-label]");
    const summary = document.querySelector("[data-summary]");
    let step = 0;
    const showStep = index => {
      step = index;
      steps.forEach((item, i) => { item.hidden = i !== step; item.classList.toggle("active", i === step); });
      prev.hidden = step === 0;
      next.textContent = step === steps.length - 1 ? "Ver resumo" : "Seguinte";
      progress.style.width = `${((step + 1) / steps.length) * 100}%`;
      progressLabel.textContent = `Passo ${step + 1} de ${steps.length}`;
    };
    const validateStep = () => {
      const fields = [...steps[step].querySelectorAll("input,textarea")];
      const invalid = fields.find(field => !field.checkValidity());
      const error = steps[step].querySelector("[data-error]");
      if (invalid) {
        error.textContent = "Preencha corretamente os campos obrigatórios.";
        invalid.focus();
        return false;
      }
      error.textContent = "";
      return true;
    };
    next.addEventListener("click", () => {
      if (!validateStep()) return;
      if (step < steps.length - 1) showStep(step + 1);
      else showSummary();
    });
    prev.addEventListener("click", () => showStep(step - 1));
    const showSummary = () => {
      const data = new FormData(form);
      const rows = [
        ["Serviço", data.get("servico")], ["Localização", data.get("localizacao")],
        ["Área", `${data.get("area")} m²`], ["Prazo", data.get("prazo")],
        ["Mensagem", data.get("mensagem")], ["Nome", data.get("nome")],
        ["Telefone", data.get("telefone")], ["Email", data.get("email")]
      ];
      document.querySelector("[data-summary-content]").innerHTML = `<dl>${rows.map(([key,value]) => `<dt>${key}</dt><dd>${escapeHtml(String(value))}</dd>`).join("")}</dl>`;
      const message = `Pedido de orçamento - Construseco\n\n${rows.map(([key,value]) => `${key}: ${value}`).join("\n")}`;
      document.querySelector("[data-whatsapp]").href = `https://wa.me/351215859626?text=${encodeURIComponent(message)}`;
      document.querySelector("[data-email]").href = `mailto:geral@construseco.pt?subject=${encodeURIComponent("Pedido de orçamento")}&body=${encodeURIComponent(message)}`;
      form.hidden = true;
      summary.hidden = false;
      summary.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    };
    document.querySelector("[data-edit]").addEventListener("click", () => {
      summary.hidden = true;
      form.hidden = false;
      showStep(3);
    });
  }

  const contactForm = document.querySelector("#contact-form");
  contactForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const data = new FormData(contactForm);
    const subject = `Contacto de ${data.get("nome")}`;
    const body = `Nome: ${data.get("nome")}\nEmail: ${data.get("email")}\nTelefone: ${data.get("telefone") || "Não indicado"}\n\n${data.get("mensagem")}`;
    window.location.href = `mailto:geral@construseco.pt?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[character]));
}
