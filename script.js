const heroSlidesContainer = document.getElementById("hero-slides");
const servicesGrid = document.getElementById("services-grid");
const projectsGrid = document.getElementById("projects-grid");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("site-nav");
const dialog = document.getElementById("project-dialog");
const dialogTitle = document.getElementById("dialog-title");
const dialogDescription = document.getElementById("dialog-description");
const dialogEyebrow = document.getElementById("dialog-eyebrow");
const projectGallery = document.getElementById("project-gallery");
const dialogClose = document.getElementById("dialog-close");
const lightboxDialog = document.getElementById("lightbox-dialog");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");
const formAlert = document.getElementById("form-alert");
const attachmentInput = document.getElementById("attachment");
const fileNameLabel = document.getElementById("file-name");

const { heroSlides, services, projects } = window.siteContent;

function preventWidows(text) {
  return text.replace(/\b([AaIiOoUuKkSsVvZz])\s+/g, "$1\u00A0");
}

function applyWidowPrevention(root) {
  if (!root) {
    return;
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parentTag = node.parentElement?.tagName;

      if (!node.nodeValue.trim() || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(parentTag)) {
        return NodeFilter.FILTER_REJECT;
      }

      return NodeFilter.FILTER_ACCEPT;
    }
  });

  while (walker.nextNode()) {
    walker.currentNode.nodeValue = preventWidows(walker.currentNode.nodeValue);
  }
}

function renderHeroSlides() {
  heroSlidesContainer.innerHTML = heroSlides
    .map(
      (slide, index) => `
        <div
          class="hero__slide ${index === 0 ? "is-active" : ""}"
          role="img"
          aria-label="${slide.alt}"
          style="background-image: url('${slide.image}')"
        ></div>
      `
    )
    .join("");

  const slides = Array.from(document.querySelectorAll(".hero__slide"));

  if (slides.length < 2) {
    return;
  }

  let activeIndex = 0;

  window.setInterval(() => {
    slides[activeIndex].classList.remove("is-active");
    activeIndex = (activeIndex + 1) % slides.length;
    slides[activeIndex].classList.add("is-active");
  }, 4500);
}

function openLightbox(image, caption) {
  lightboxImage.src = image;
  lightboxImage.alt = caption;
  lightboxCaption.innerHTML = preventWidows(caption);
  lightboxDialog.showModal();
}

function closeOnOutsideClick(targetDialog, event) {
  const bounds = targetDialog.getBoundingClientRect();
  const clickedOutside =
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom;

  if (clickedOutside) {
    targetDialog.close();
  }
}

function renderGallery(items) {
  projectGallery.innerHTML = items
    .map(
      (item, index) => `
        <figure class="gallery-card">
          <button
            class="gallery-card__trigger"
            type="button"
            data-gallery-index="${index}"
            aria-label="Zobrazit fotografii ${item.caption} v plné velikosti"
          >
            <img src="${item.image}" alt="${item.caption}" />
          </button>
          <figcaption>${preventWidows(item.caption)}</figcaption>
        </figure>
      `
    )
    .join("");

  document.querySelectorAll("[data-gallery-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = items[Number(button.dataset.galleryIndex)];
      openLightbox(item.image, item.caption);
    });
  });
}

function openDialog(type, title, description, gallery) {
  dialogEyebrow.textContent = type;
  dialogTitle.textContent = title;
  dialogDescription.innerHTML = preventWidows(description);
  renderGallery(gallery);
  applyWidowPrevention(dialog);
  dialog.showModal();
}

function renderServices() {
  servicesGrid.innerHTML = services
    .map(
      (service, index) => `
        <article class="service-card">
          <button
            class="service-card__image service-card__trigger"
            type="button"
            data-service-index="${index}"
            aria-label="Zobrazit ukázky služby ${service.title}"
            style="background-image: url('${service.image}'); background-position: ${service.imagePosition || "center center"}"
          ></button>
          <div class="service-card__content">
            <h3>${service.title}</h3>
            <p>${preventWidows(service.description)}</p>
          </div>
        </article>
      `
    )
    .join("");

  document.querySelectorAll("[data-service-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const service = services[Number(button.dataset.serviceIndex)];
      openDialog("Služba", service.title, service.summary, service.gallery);
    });
  });
}

function openProject(projectIndex) {
  const project = projects[projectIndex];
  openDialog("Projekt", project.title, project.summary, project.gallery);
}

function renderProjects() {
  projectsGrid.innerHTML = projects
    .map(
      (project, index) => `
        <button class="project-card" type="button" data-project-index="${index}">
          <div class="project-card__image" style="background-image: url('${project.cover}'); background-position: ${project.coverPosition || "center center"}"></div>
          <div class="project-card__content">
            <span class="project-card__tag">${project.category}</span>
            <h3>${project.title}</h3>
            <p>${preventWidows(project.summary)}</p>
          </div>
        </button>
      `
    )
    .join("");

  document.querySelectorAll("[data-project-index]").forEach((button) => {
    button.addEventListener("click", () => {
      openProject(Number(button.dataset.projectIndex));
    });
  });
}

function bindMenu() {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function showFormStatus() {
  if (!formAlert) {
    return;
  }

  const url = new URL(window.location.href);
  const status = url.searchParams.get("form");

  if (status === "success") {
    formAlert.hidden = false;
    formAlert.className = "form-alert is-success";
    formAlert.textContent =
      "Děkujeme, vaši poptávku jsme přijali. Ozveme se vám s vyjádřením nejpozději do 3 pracovních dnů.";
    applyWidowPrevention(formAlert);
  } else if (status === "error") {
    formAlert.hidden = false;
    formAlert.className = "form-alert is-error";
    formAlert.textContent =
      "Poptávku se nepodařilo odeslat. Zkuste to prosím znovu, případně nám napište na mipastav@centrum.cz.";
    applyWidowPrevention(formAlert);
  }
}

function bindFileInput() {
  if (!attachmentInput || !fileNameLabel) {
    return;
  }

  attachmentInput.addEventListener("change", () => {
    fileNameLabel.textContent =
      attachmentInput.files && attachmentInput.files.length > 0
        ? attachmentInput.files[0].name
        : "Soubor nevybrán";
  });
}

dialogClose.addEventListener("click", () => dialog.close());
lightboxClose.addEventListener("click", () => lightboxDialog.close());

dialog.addEventListener("click", (event) => {
  closeOnOutsideClick(dialog, event);
});

lightboxDialog.addEventListener("click", (event) => {
  closeOnOutsideClick(lightboxDialog, event);
});

renderHeroSlides();
renderServices();
renderProjects();
bindMenu();
showFormStatus();
bindFileInput();
applyWidowPrevention(document.body);