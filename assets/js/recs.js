(function () {
  var grid = document.getElementById("recsGrid");
  var filters = document.getElementById("recsFilters");
  var empty = document.getElementById("recsEmpty");
  var disclosure = document.getElementById("recsDisclosure");
  if (!grid) return;

  function affiliateUrl(url, tag) {
    try {
      var u = new URL(url, window.location.origin);
      if (/amazon\./i.test(u.hostname) && tag) {
        u.searchParams.set("tag", tag);
      }
      return u.toString();
    } catch (e) {
      return url;
    }
  }

  fetch("/assets/data/recs.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var tag = data.affiliateTag || "justaminute06-20";
      if (disclosure && data.disclosure) disclosure.textContent = data.disclosure;
      var items = Array.isArray(data.items) ? data.items : [];
      var cats = ["All"].concat(data.categories || []);
      var active = "All";

      function renderFilters() {
        filters.innerHTML = "";
        cats.forEach(function (cat) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "chip";
          btn.textContent = cat;
          btn.setAttribute("aria-pressed", cat === active ? "true" : "false");
          btn.addEventListener("click", function () {
            active = cat;
            renderFilters();
            renderItems();
          });
          filters.appendChild(btn);
        });
      }

      function renderItems() {
        grid.innerHTML = "";
        var shown = items.filter(function (item) {
          return active === "All" || item.category === active;
        });
        if (!shown.length) {
          empty.hidden = false;
          return;
        }
        empty.hidden = true;
        shown.forEach(function (item) {
          var card = document.createElement("article");
          card.className = "card rec-card";
          var href = affiliateUrl(item.url || "#", tag);
          card.innerHTML =
            '<p class="rec-meta"></p><h3></h3><p></p><p class="btn-row" style="margin-top:14px"><a class="btn btn-navy" target="_blank" rel="noopener sponsored">View on Amazon</a></p>';
          card.querySelector(".rec-meta").textContent = item.category || "";
          card.querySelector("h3").textContent = item.title || "Recommendation";
          card.querySelector("p:nth-of-type(2)").textContent = item.blurb || "";
          var a = card.querySelector("a");
          a.href = href;
          if (item.cta) a.textContent = item.cta;
          grid.appendChild(card);
        });
      }

      renderFilters();
      renderItems();
    })
    .catch(function () {
      empty.hidden = false;
      empty.textContent = "Recommendations could not be loaded. Please try again later.";
    });
})();
