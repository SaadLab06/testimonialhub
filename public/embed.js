(function () {
  "use strict";

  var API_BASE =
    window.__TESTIMONIAL_HUB_URL__ ||
    (document.currentScript && document.currentScript.src
      ? document.currentScript.src.replace(/\/embed\.js.*$/, "")
      : "");

  function getInitials(name) {
    return name
      .split(" ")
      .map(function (n) { return n[0]; })
      .join("")
      .toUpperCase()
      .substring(0, 2);
  }

  function escapeText(str) {
    if (!str) return "";
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.textContent || "";
  }

  function formatDate(dateStr) {
    try {
      var d = new Date(dateStr);
      return d.toLocaleDateString("en-US", {
        month: "short", day: "numeric", year: "numeric"
      });
    } catch (e) { return ""; }
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (key === "className") node.className = attrs[key];
        else if (key === "style" && typeof attrs[key] === "object") {
          Object.keys(attrs[key]).forEach(function (s) { node.style[s] = attrs[key][s]; });
        } else node.setAttribute(key, attrs[key]);
      });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (typeof c === "string") node.appendChild(document.createTextNode(c));
        else if (c) node.appendChild(c);
      });
    }
    return node;
  }

  function createStarSVG(filled) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", filled ? "#D4A853" : "#ccc");
    svg.style.width = "16px";
    svg.style.height = "16px";
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z");
    svg.appendChild(path);
    return svg;
  }

  function createStars(rating) {
    var container = el("div", { style: { display: "flex", gap: "2px", marginBottom: "0.75rem" } });
    for (var i = 1; i <= 5; i++) {
      container.appendChild(createStarSVG(i <= rating));
    }
    return container;
  }

  function createCard(t, widget, isDark) {
    var cardBg = isDark ? "#141416" : "#ffffff";
    var cardBorder = isDark ? "#2a2a30" : "#e5e5e0";
    var textColor = isDark ? "#f5f5f7" : "#1a1a1a";
    var quoteColor = isDark ? "rgba(245,245,247,0.9)" : "#333";
    var mutedColor = isDark ? "#8b8b96" : "#6b6b6b";
    var accentBg = isDark ? "rgba(212,168,83,0.12)" : "rgba(212,168,83,0.1)";

    var card = el("div", {
      style: {
        breakInside: "avoid",
        marginBottom: "1rem",
        borderRadius: "12px",
        padding: "1.25rem",
        background: cardBg,
        border: "1px solid " + cardBorder,
        color: textColor,
        transition: "box-shadow 0.2s"
      }
    });

    // Stars
    if (widget.show_rating && t.rating) {
      card.appendChild(createStars(t.rating));
    }

    // Quote
    if (t.content) {
      var quote = el("p", {
        style: {
          fontStyle: "italic",
          fontFamily: "Georgia, 'Times New Roman', serif",
          lineHeight: "1.6",
          margin: "0 0 1rem 0",
          fontSize: "0.875rem",
          color: quoteColor
        }
      });
      quote.textContent = "\u201C" + escapeText(t.content) + "\u201D";
      card.appendChild(quote);
    }

    // Author row
    var authorRow = el("div", { style: { display: "flex", alignItems: "center", gap: "0.75rem" } });

    if (widget.show_avatar) {
      if (t.submitter_avatar_url) {
        var img = el("img", {
          src: t.submitter_avatar_url,
          alt: escapeText(t.submitter_name),
          style: {
            width: "36px", height: "36px", borderRadius: "50%",
            objectFit: "cover", flexShrink: "0"
          }
        });
        authorRow.appendChild(img);
      } else {
        var fallback = el("div", {
          style: {
            width: "36px", height: "36px", borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.75rem", fontWeight: "600", flexShrink: "0",
            background: accentBg, color: "#D4A853"
          }
        }, getInitials(t.submitter_name));
        authorRow.appendChild(fallback);
      }
    }

    var info = el("div");
    var nameEl = el("p", {
      style: { fontSize: "0.875rem", fontWeight: "600", margin: "0", color: textColor }
    }, escapeText(t.submitter_name));
    info.appendChild(nameEl);

    if (widget.show_company) {
      var parts = [t.submitter_title, t.submitter_company].filter(Boolean);
      if (parts.length > 0) {
        var companyEl = el("p", {
          style: { fontSize: "0.75rem", margin: "0", color: mutedColor }
        }, escapeText(parts.join(" at ")));
        info.appendChild(companyEl);
      }
    }
    authorRow.appendChild(info);
    card.appendChild(authorRow);

    // Date
    if (widget.show_date && t.created_at) {
      var dateEl = el("p", {
        style: { fontSize: "0.75rem", marginTop: "0.75rem", color: mutedColor }
      }, formatDate(t.created_at));
      card.appendChild(dateEl);
    }

    return card;
  }

  function renderWidget(shadow, data) {
    var widget = data.widget;
    var testimonials = data.testimonials;

    var theme = widget.theme;
    if (theme === "auto") {
      theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    var isDark = theme === "dark";

    // Clear shadow
    while (shadow.firstChild) shadow.removeChild(shadow.firstChild);

    // Custom CSS via <style>
    if (widget.custom_css) {
      var styleEl = document.createElement("style");
      styleEl.textContent = widget.custom_css;
      shadow.appendChild(styleEl);
    }

    // Host style
    var hostStyle = document.createElement("style");
    hostStyle.textContent = ":host { display: block; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }";
    shadow.appendChild(hostStyle);

    var container = el("div", { style: { width: "100%" } });

    if (testimonials.length === 0) {
      var mutedColor = isDark ? "#8b8b96" : "#6b6b6b";
      var emptyEl = el("p", {
        style: { textAlign: "center", padding: "2rem", fontSize: "0.875rem", color: mutedColor }
      }, "No testimonials yet.");
      container.appendChild(emptyEl);
    } else {
      var columns = widget.columns || 3;
      var wall = el("div", {
        style: { columnCount: String(columns), columnGap: "1rem" }
      });
      for (var i = 0; i < testimonials.length; i++) {
        wall.appendChild(createCard(testimonials[i], widget, isDark));
      }
      container.appendChild(wall);
    }

    // Branding
    if (widget.show_branding) {
      var brandingDiv = el("div", {
        style: { textAlign: "center", marginTop: "1rem", fontSize: "0.7rem" }
      });
      var brandingLink = el("a", {
        href: "https://testimonialhub.dev",
        target: "_blank",
        rel: "noopener noreferrer",
        style: { color: isDark ? "#8b8b96" : "#6b6b6b", textDecoration: "none" }
      }, "Powered by TestimonialHub");
      brandingDiv.appendChild(brandingLink);
      container.appendChild(brandingDiv);
    }

    shadow.appendChild(container);
  }

  function init() {
    var elements = document.querySelectorAll("[data-testimonial-hub-widget]");

    for (var i = 0; i < elements.length; i++) {
      (function (elem) {
        var widgetId = elem.getAttribute("data-testimonial-hub-widget");
        if (!widgetId) return;

        // Skip if already initialized
        if (elem.getAttribute("data-th-initialized")) return;
        elem.setAttribute("data-th-initialized", "true");

        // Create shadow DOM for isolation
        var shadow;
        if (elem.attachShadow) {
          shadow = elem.attachShadow({ mode: "open" });
        } else {
          shadow = elem;
        }

        // Fetch and render
        var url = API_BASE + "/api/widgets/" + encodeURIComponent(widgetId);
        var xhr = new XMLHttpRequest();
        xhr.open("GET", url, true);
        xhr.onload = function () {
          if (xhr.status === 200) {
            try {
              var responseData = JSON.parse(xhr.responseText);
              renderWidget(shadow, responseData);
            } catch (e) {
              var errEl = document.createElement("p");
              errEl.style.color = "#999";
              errEl.style.fontSize = "14px";
              errEl.textContent = "Failed to load testimonials.";
              shadow.appendChild(errEl);
            }
          } else {
            var errEl2 = document.createElement("p");
            errEl2.style.color = "#999";
            errEl2.style.fontSize = "14px";
            errEl2.textContent = "Widget not found.";
            shadow.appendChild(errEl2);
          }
        };
        xhr.onerror = function () {
          var errEl3 = document.createElement("p");
          errEl3.style.color = "#999";
          errEl3.style.fontSize = "14px";
          errEl3.textContent = "Failed to load testimonials.";
          shadow.appendChild(errEl3);
        };
        xhr.send();
      })(elements[i]);
    }
  }

  // Run on load or immediately if DOM is ready
  if (document.readyState === "complete" || document.readyState === "interactive") {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
