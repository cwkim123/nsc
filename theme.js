(function () {
  var STORAGE_KEY = "theme";
  var root = document.documentElement;
  var toggle = document.getElementById("theme-toggle");
  var icon = toggle.querySelector(".theme-toggle__icon");
  var label = toggle.querySelector(".theme-toggle__label");

  function getPreferredTheme() {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    if (theme === "dark") {
      icon.textContent = "☀️";
      label.textContent = "라이트 모드";
      toggle.setAttribute("aria-label", "라이트 모드로 전환");
    } else {
      icon.textContent = "🌙";
      label.textContent = "다크 모드";
      toggle.setAttribute("aria-label", "다크 모드로 전환");
    }
  }

  function setTheme(theme) {
    localStorage.setItem(STORAGE_KEY, theme);
    applyTheme(theme);
  }

  applyTheme(getPreferredTheme());

  toggle.addEventListener("click", function () {
    var nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  });
})();

(function () {
  var issueNav = document.querySelector(".issue-nav");
  if (!issueNav) {
    return;
  }

  var navLinks = issueNav.querySelectorAll(".issue-nav__link");
  var issues = {
    "issue-409": document.getElementById("issue-409"),
    "issue-408": document.getElementById("issue-408"),
  };

  function navOffset() {
    return issueNav.offsetHeight + 8;
  }

  function getIssueIdFromElement(el) {
    var node = el;
    while (node && node !== document.body) {
      if (node.classList && node.classList.contains("issue-section")) {
        return node.id;
      }
      node = node.parentElement;
    }
    return null;
  }

  function setActiveIssue(issueId) {
    Object.keys(issues).forEach(function (id) {
      var section = issues[id];
      if (!section) {
        return;
      }
      section.hidden = id !== issueId;
    });

    navLinks.forEach(function (link) {
      var target = link.getAttribute("href").slice(1);
      link.classList.toggle("issue-nav__link--active", target === issueId);
    });
  }

  function scrollToElement(el) {
    if (!el) {
      return;
    }
    var top = el.getBoundingClientRect().top + window.scrollY - navOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  function showIssue(issueId) {
    if (!issues[issueId]) {
      return;
    }
    setActiveIssue(issueId);
    window.scrollTo(0, 0);
    history.replaceState(null, "", "#" + issueId);
  }

  function navigateToHash(id) {
    if (issues[id]) {
      showIssue(id);
      return;
    }

    var target = document.getElementById(id);
    if (!target) {
      return;
    }

    var issueId = getIssueIdFromElement(target);
    if (issueId) {
      setActiveIssue(issueId);
    }

    history.replaceState(null, "", "#" + id);
    requestAnimationFrame(function () {
      scrollToElement(target);
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      showIssue(link.getAttribute("href").slice(1));
    });
  });

  document.addEventListener("click", function (e) {
    var anchor = e.target.closest('a[href^="#"]');
    if (!anchor || anchor.closest(".issue-nav")) {
      return;
    }

    var id = anchor.getAttribute("href").slice(1);
    if (!id) {
      return;
    }

    if (!document.getElementById(id)) {
      return;
    }

    e.preventDefault();
    navigateToHash(id);
  });

  window.addEventListener("hashchange", function () {
    var id = location.hash.slice(1);
    if (id) {
      navigateToHash(id);
    }
  });

  var initialHash = location.hash.slice(1);
  if (initialHash) {
    navigateToHash(initialHash);
  } else {
    setActiveIssue("issue-409");
  }
})();
