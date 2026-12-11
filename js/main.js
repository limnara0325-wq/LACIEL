"use strict";

// 헤더: 전체 메뉴 및 안내 창
const menuToggle = document.querySelector(".menu-toggle");
const siteMenu = document.querySelector("#site-menu");
const dialogs = document.querySelectorAll("dialog");

// 지정한 안내 창을 열고 전체 메뉴 버튼의 상태를 갱신합니다.
function openDialog(dialog) {
  if (!dialog || dialog.open) return;

  dialog.showModal();

  if (dialog === siteMenu) {
    menuToggle.setAttribute("aria-expanded", "true");
  }
}

// 전체 메뉴를 엽니다.
function openMenu() {
  openDialog(siteMenu);
}

// 연결된 검색 또는 장바구니 안내 창을 엽니다.
function openUtilityDialog(event) {
  const dialog = document.getElementById(event.currentTarget.dataset.dialog);
  openDialog(dialog);
}

// 닫기 버튼으로 안내 창을 닫습니다.
function closeDialog(event) {
  event.currentTarget.closest("dialog").close();
}

// 안내 창 바깥의 배경을 누르면 창을 닫습니다.
function closeOnBackdrop(event) {
  if (event.target !== event.currentTarget) return;

  const bounds = event.currentTarget.getBoundingClientRect();
  const isOutside = event.clientX < bounds.left || event.clientX > bounds.right
    || event.clientY < bounds.top || event.clientY > bounds.bottom;

  if (isOutside) event.currentTarget.close();
}

// 창 안의 페이지 이동 링크를 누르면 창을 닫습니다.
function closeOnNavigation(event) {
  if (event.target.closest('a[href^="#"]')) {
    event.currentTarget.close();
  }
}

// Escape 키를 포함한 창 닫힘 동작에 맞춰 메뉴 접근성 상태를 초기화합니다.
function resetMenuState(event) {
  if (event.currentTarget === siteMenu) {
    menuToggle.setAttribute("aria-expanded", "false");
  }
}

menuToggle.addEventListener("click", openMenu);

// 각 헤더 버튼에 해당하는 안내 창 열기 동작을 연결합니다.
document.querySelectorAll("[data-dialog]").forEach(function bindDialogTrigger(button) {
  button.addEventListener("click", openUtilityDialog);
});

// 각 안내 창의 닫기 버튼을 연결합니다.
document.querySelectorAll(".dialog-close").forEach(function bindDialogClose(button) {
  button.addEventListener("click", closeDialog);
});

// 배경 클릭, 페이지 이동, 창 닫힘 상태를 안내 창마다 연결합니다.
dialogs.forEach(function bindDialogEvents(dialog) {
  dialog.addEventListener("click", closeOnBackdrop);
  dialog.addEventListener("click", closeOnNavigation);
  dialog.addEventListener("close", resetMenuState);
});

// 컬렉션 검색
const searchInput = document.querySelector("#collection-search");
const searchItems = document.querySelectorAll("[data-search]");
const searchEmpty = document.querySelector(".search-empty");

// 입력한 한글 또는 영문 이름과 일치하는 컬렉션만 표시합니다.
function filterCollections() {
  const query = searchInput.value.trim().toLowerCase().replace(/\s+/g, "");
  let matchCount = 0;

  // 검색어가 포함된 컬렉션을 표시하고 결과 개수를 셉니다.
  searchItems.forEach(function filterCollection(item) {
    const name = item.dataset.search.replace(/\s+/g, "");
    const matches = name.includes(query);
    item.hidden = !matches;
    if (matches) matchCount += 1;
  });

  searchEmpty.hidden = matchCount > 0;
}

searchInput.addEventListener("input", filterCollections);

// 섹션 5~7: 향 컬렉션 슬라이드
const scentCarousel = document.querySelector(".scent-chapters");
const scentTrack = scentCarousel.querySelector(".scent-chapters__track");
const scentSlides = Array.from(scentCarousel.querySelectorAll(".scent-slide"));
const scentPagination = scentCarousel.querySelectorAll("[data-slide-index]");
const scentStatus = scentCarousel.querySelector(".scent-chapters__status");
let scentIndex = 0;
let scentPointerStart = null;
let scentDidSwipe = false;
const scentMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let scentAutoTimer = null;
let scentInView = false;
let scentIsHovered = false;
let scentHasFocus = false;

// 선택한 향으로 이동하고 현재 슬라이드의 접근성 상태를 갱신합니다.
function showScentSlide(index) {
  scentIndex = (index + scentSlides.length) % scentSlides.length;
  scentTrack.style.transform = `translateX(-${scentIndex * 100}%)`;

  // 화면에 표시되는 슬라이드만 키보드와 보조 기술로 탐색하게 합니다.
  scentSlides.forEach(function updateScentSlide(slide, slideIndex) {
    const isActive = slideIndex === scentIndex;
    slide.inert = !isActive;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });

  // 현재 향에 해당하는 하단 표시를 활성화합니다.
  scentPagination.forEach(function updateScentPagination(button, buttonIndex) {
    if (buttonIndex === scentIndex) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });

  scentStatus.textContent = `${scentIndex + 1} / 3 · ${scentSlides[scentIndex].querySelector("h3").textContent.slice(3)}`;
  scheduleScentAutoplay();
}

// 화면에 표시되고 사용자가 조작하지 않을 때만 2초 뒤 다음 향으로 이동합니다.
function scheduleScentAutoplay() {
  window.clearTimeout(scentAutoTimer);
  scentAutoTimer = null;
  scentStatus.setAttribute("aria-live", scentHasFocus ? "polite" : "off");
  const isPhotoSelected = scentSlides[scentIndex].querySelector(".is-hovered");
  if (!scentInView || scentIsHovered || scentHasFocus || scentPointerStart
    || document.hidden || scentMotionPreference.matches || isPhotoSelected) return;
  scentAutoTimer = window.setTimeout(advanceScentAutomatically, 2000);
}

// 자동 전환 시간이 되면 다음 슬라이드를 표시하고 마지막 향 이후에는 처음으로 돌아갑니다.
function advanceScentAutomatically() {
  showScentSlide(scentIndex + 1);
}

// 슬라이드가 화면에 들어오면 등장 효과와 자동 전환을 시작합니다.
function updateScentVisibility(entries) {
  scentInView = entries[0].isIntersecting;
  scentCarousel.classList.toggle("is-in-view", scentInView);
  scheduleScentAutoplay();
}

// 마우스가 슬라이드 위에 있는 동안 자동 전환을 정지합니다.
function pauseScentOnHover(event) {
  if (event.pointerType === "touch") return;
  scentIsHovered = true;
  scheduleScentAutoplay();
}

// 마우스가 슬라이드를 벗어나면 자동 전환을 다시 예약합니다.
function resumeScentAfterHover() {
  scentIsHovered = false;
  scheduleScentAutoplay();
}

// 키보드나 버튼으로 슬라이드를 조작하는 동안 자동 전환을 정지합니다.
function pauseScentOnFocus() {
  scentHasFocus = true;
  scheduleScentAutoplay();
}

// 키보드 초점이 슬라이드 밖으로 이동하면 자동 전환을 다시 예약합니다.
function resumeScentAfterFocus(event) {
  if (scentCarousel.contains(event.relatedTarget)) return;
  scentHasFocus = false;
  scheduleScentAutoplay();
}

// 하단 번호를 누르면 해당 향으로 바로 이동합니다.
function selectScentSlide(event) {
  showScentSlide(Number(event.currentTarget.dataset.slideIndex));
}

// 방향키와 Home 및 End 키로 슬라이드를 이동합니다.
function navigateScentByKeyboard(event) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Home") showScentSlide(0);
  else if (event.key === "End") showScentSlide(scentSlides.length - 1);
  else showScentSlide(scentIndex + (event.key === "ArrowRight" ? 1 : -1));
}

// 드래그 또는 터치가 시작된 위치를 기억합니다.
function startScentSwipe(event) {
  if (!event.isPrimary || event.button !== 0) return;
  scentPointerStart = { x: event.clientX, y: event.clientY };
  scentDidSwipe = false;
  scheduleScentAutoplay();
}

// 충분히 가로로 밀었을 때만 슬라이드를 넘겨 세로 스크롤을 유지합니다.
function endScentSwipe(event) {
  if (!scentPointerStart) return;
  const distanceX = event.clientX - scentPointerStart.x;
  const distanceY = event.clientY - scentPointerStart.y;
  scentPointerStart = null;
  scheduleScentAutoplay();
  if (Math.abs(distanceX) < 50 || Math.abs(distanceX) <= Math.abs(distanceY)) return;
  scentDidSwipe = true;
  showScentSlide(scentIndex + (distanceX < 0 ? 1 : -1));
}

// 취소된 터치의 시작 위치를 초기화합니다.
function cancelScentSwipe() {
  scentPointerStart = null;
  scheduleScentAutoplay();
}

// 터치 기기에서는 사진을 눌러 호버 사진을 표시하거나 숨깁니다.
function toggleScentPhoto(event) {
  if (scentDidSwipe || window.matchMedia("(hover: hover)").matches) return;
  event.currentTarget.classList.toggle("is-hovered");
  event.currentTarget.blur();
  scheduleScentAutoplay();
}

// 각 하단 번호에 해당 향으로 이동하는 동작을 연결합니다.
scentPagination.forEach(function bindScentPagination(button) {
  button.addEventListener("click", selectScentSlide);
});

// 제품 사진마다 터치 호버 전환 동작을 연결합니다.
scentCarousel.querySelectorAll(".scent-slide__visual").forEach(function bindScentPhoto(visual) {
  visual.addEventListener("click", toggleScentPhoto);
  visual.addEventListener("pointerenter", pauseScentOnHover);
  visual.addEventListener("pointerleave", resumeScentAfterHover);
});

scentCarousel.addEventListener("keydown", navigateScentByKeyboard);
scentCarousel.addEventListener("focusin", pauseScentOnFocus);
scentCarousel.addEventListener("focusout", resumeScentAfterFocus);
document.addEventListener("visibilitychange", scheduleScentAutoplay);
scentMotionPreference.addEventListener("change", scheduleScentAutoplay);
scentCarousel.querySelector(".scent-chapters__viewport").addEventListener("pointerdown", startScentSwipe);
window.addEventListener("pointerup", endScentSwipe);
window.addEventListener("pointercancel", cancelScentSwipe);
showScentSlide(0);
const scentVisibilityObserver = new IntersectionObserver(updateScentVisibility, { threshold: 0.25 });
scentVisibilityObserver.observe(scentCarousel);

// 섹션 3: 스토리 전환 영상
const storyVideo = document.querySelector(".story-transition video");
const storyReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// 화면 안에 있는 영상만 재생하고 모션 감소 설정 시 정지합니다.
function updateStoryVideo(entries) {
  if (entries[0].isIntersecting && !storyReducedMotion.matches) {
    storyVideo.play().catch(handleStoryVideoPlayback);
  } else {
    storyVideo.pause();
  }
}

// 자동 재생이 제한된 환경에서는 포스터 이미지를 유지합니다.
function handleStoryVideoPlayback() {
  storyVideo.pause();
}

const storyVideoObserver = new IntersectionObserver(updateStoryVideo, { threshold: 0.1 });
storyVideoObserver.observe(storyVideo);

// 섹션 9~10: 캠페인 영상
const campaignVideo = document.querySelector(".campaign__video");

// 영상이 화면에 나타날 때 재생하고 화면 밖에서는 정지합니다.
function updateCampaignVideo(entries) {
  if (entries[0].isIntersecting && !storyReducedMotion.matches) {
    campaignVideo.play().catch(handleCampaignPlayback);
  } else {
    campaignVideo.pause();
  }
}

// 자동 재생이 제한되면 영상을 정지 상태로 유지합니다.
function handleCampaignPlayback() {
  campaignVideo.pause();
}

const campaignVideoObserver = new IntersectionObserver(updateCampaignVideo, { threshold: 0.1 });
campaignVideoObserver.observe(campaignVideo);

// 공통 스크롤 등장: 캠페인 영상을 제외한 페이지 요소
const storyRevealTargets = document.querySelectorAll(
  [
    ".hero__slides",
    ".hero__arrow",
    ".brand-story__heading .section-heading",
    ".brand-story__question > p",
    ".brand-story__intro",
    ".story-feature__image",
    ".story-feature__copy",
    ".brand-story__closing > p",
    ".brand-story__closing .scroll-arrow",
    ".story-transition__image",
    ".story-transition__copy > *",
    ".collection__heading > *",
    ".collection__visual img",
    ".scent-chapters__controls",
    ".experience__heading .section-heading",
    ".experience__subtitle",
    ".experience__question",
    ".experience__card",
    ".experience__link",
    ".campaign__heading .section-heading",
    ".campaign__copy > p",
    ".site-footer__social > a",
    ".site-footer__links > a",
    ".site-footer__contact > *",
    ".site-footer__company > *",
    ".site-footer__logo"
  ].join(", ")
);

// 요소가 화면에 들어오면 아래에서 위로 나타나도록 한 번만 표시합니다.
function revealStoryText(entries, observer) {
  // 화면에 진입한 각 문구의 등장 상태를 갱신합니다.
  entries.forEach(function revealStoryEntry(entry) {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-visible");
    observer.unobserve(entry.target);
  });
}

const storyTextObserver = new IntersectionObserver(revealStoryText, {
  threshold: 0.2,
  rootMargin: "0px 0px -24px 0px"
});

// 각 요소의 스크롤 등장을 연결하고 설명 문구에 짧은 시간차를 지정합니다.
storyRevealTargets.forEach(function prepareStoryReveal(element) {
  element.classList.add("story-reveal");
  if (element.matches(".brand-story__question > p + p, .brand-story__closing > p + p, .story-transition__copy > p, .collection__heading > p")) {
    element.style.setProperty("--story-reveal-delay", "80ms");
  }
  storyTextObserver.observe(element);
});

// 섹션 1: 메인 배너 페이드 슬라이드
const heroCarousel = document.querySelector(".hero");
const heroSlides = Array.from(heroCarousel.querySelectorAll(".hero__slide"));
let heroIndex = 0;
let heroAutoTimer = null;
let heroInView = false;
let heroPointerStart = null;
let heroNavigationId = 0;

// 다음 이미지가 준비되면 문구와 함께 페이드 전환합니다.
async function showHeroSlide(index) {
  const nextIndex = (index + heroSlides.length) % heroSlides.length;
  const requestId = ++heroNavigationId;
  const nextImage = heroSlides[nextIndex].querySelector("img");
  try {
    await nextImage.decode();
  } catch {
    scheduleHeroAutoplay();
    return;
  }
  if (requestId !== heroNavigationId) return;
  heroIndex = nextIndex;

  // 현재 배너만 활성화하고 나머지 배너는 보조 기술의 탐색에서 제외합니다.
  heroSlides.forEach(function updateHeroSlide(slide, slideIndex) {
    const active = slideIndex === heroIndex;
    slide.classList.toggle("is-active", active);
    slide.inert = !active;
    slide.setAttribute("aria-hidden", String(!active));
  });

  scheduleHeroAutoplay();
}

// 배너가 화면에 있고 드래그 중이 아닐 때 4초 뒤 다음 이미지를 예약합니다.
function scheduleHeroAutoplay() {
  window.clearTimeout(heroAutoTimer);
  heroAutoTimer = null;
  if (!heroInView || heroPointerStart || document.hidden || scentMotionPreference.matches) return;
  heroAutoTimer = window.setTimeout(advanceHeroAutomatically, 4000);
}

// 마지막 배너 다음에는 첫 배너로 돌아가며 자동 전환합니다.
function advanceHeroAutomatically() {
  showHeroSlide(heroIndex + 1);
}

// 배너가 화면을 벗어나면 자동 전환을 멈추고 다시 보이면 시작합니다.
function updateHeroVisibility(entries) {
  heroInView = entries[0].isIntersecting;
  scheduleHeroAutoplay();
}

// 드래그 시작 위치를 기억하고 자동 전환을 잠시 정지합니다.
function startHeroDrag(event) {
  if (event.target.closest("button, a")) return;
  if (!event.isPrimary || event.button !== 0) return;
  heroPointerStart = { x: event.clientX, y: event.clientY };
  heroCarousel.classList.add("is-dragging");
  heroCarousel.setPointerCapture(event.pointerId);
  scheduleHeroAutoplay();
}

// 가로로 드래그한 방향에 맞춰 이전 또는 다음 배너를 페이드 전환합니다.
function endHeroDrag(event) {
  if (!heroPointerStart) return;
  const distanceX = event.clientX - heroPointerStart.x;
  const distanceY = event.clientY - heroPointerStart.y;
  heroPointerStart = null;
  heroCarousel.classList.remove("is-dragging");
  if (heroCarousel.hasPointerCapture(event.pointerId)) heroCarousel.releasePointerCapture(event.pointerId);
  if (Math.abs(distanceX) >= 50 && Math.abs(distanceX) > Math.abs(distanceY)) {
    showHeroSlide(heroIndex + (distanceX < 0 ? 1 : -1));
  } else {
    scheduleHeroAutoplay();
  }
}

// 세로 스크롤 등으로 드래그가 취소되면 배너 자동 전환을 재개합니다.
function cancelHeroDrag() {
  heroPointerStart = null;
  heroCarousel.classList.remove("is-dragging");
  scheduleHeroAutoplay();
}

// 배너에 초점을 둔 상태에서 좌우 방향키로 이미지를 전환합니다.
function navigateHeroByKeyboard(event) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showHeroSlide(heroIndex + (event.key === "ArrowRight" ? 1 : -1));
}

// 좌우 화살표를 누르면 해당 방향의 배너로 이동하고 자동 전환 시간을 다시 셉니다.
function stepHeroSlide(event) {
  showHeroSlide(heroIndex + Number(event.currentTarget.dataset.heroStep));
}

// 각 화살표에 이전 및 다음 배너 이동 동작을 연결합니다.
heroCarousel.querySelectorAll("[data-hero-step]").forEach(function bindHeroArrow(button) {
  button.addEventListener("click", stepHeroSlide);
});

heroCarousel.addEventListener("pointerdown", startHeroDrag);
heroCarousel.addEventListener("pointerup", endHeroDrag);
heroCarousel.addEventListener("pointercancel", cancelHeroDrag);
heroCarousel.addEventListener("lostpointercapture", cancelHeroDrag);
heroCarousel.addEventListener("keydown", navigateHeroByKeyboard);
document.addEventListener("visibilitychange", scheduleHeroAutoplay);
scentMotionPreference.addEventListener("change", scheduleHeroAutoplay);
const heroVisibilityObserver = new IntersectionObserver(updateHeroVisibility, { threshold: 0.2 });
heroVisibilityObserver.observe(heroCarousel);
