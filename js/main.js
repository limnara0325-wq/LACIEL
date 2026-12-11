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

document.querySelectorAll("[data-dialog]").forEach(function bindDialogTrigger(button) {
  // 각 헤더 버튼에 해당하는 안내 창 열기 동작을 연결합니다.
  button.addEventListener("click", openUtilityDialog);
});

document.querySelectorAll(".dialog-close").forEach(function bindDialogClose(button) {
  // 각 안내 창의 닫기 버튼을 연결합니다.
  button.addEventListener("click", closeDialog);
});

dialogs.forEach(function bindDialogEvents(dialog) {
  // 배경 클릭, 페이지 이동, 창 닫힘 상태를 안내 창마다 연결합니다.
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

  searchItems.forEach(function filterCollection(item) {
    // 검색어가 포함된 컬렉션을 표시하고 결과 개수를 셉니다.
    const name = item.dataset.search.replace(/\s+/g, "");
    const matches = name.includes(query);
    item.hidden = !matches;
    if (matches) matchCount += 1;
  });

  searchEmpty.hidden = matchCount > 0;
}

searchInput.addEventListener("input", filterCollections);
