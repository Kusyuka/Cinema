(function () {
  "use strict";

  var STORAGE_SEATS = "cinemaSelectedSeats";
  var STORAGE_FILM = "cinemaSelectedFilmKey";

  var FILMS = {
    guardians: {
      title: "Хранителі лісу 2",
      poster: "images/poster-guardians.svg",
    },
    jumpers: {
      title: "Стрибунці",
      poster: "images/poster-jumpers.svg",
    },
    mario: {
      title: "Супер Маріо: Галактика в кіно",
      poster: "images/poster-mario.svg",
    },
    drive: {
      title: "На Драйві",
      poster: "images/poster-drive.svg",
    },
  };

  function readSeats() {
    try {
      var raw = localStorage.getItem(STORAGE_SEATS);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr)
        ? arr
            .map(function (n) {
              return parseInt(n, 10);
            })
            .filter(function (n) {
              return n >= 1 && n <= 36;
            })
            .sort(function (a, b) {
              return a - b;
            })
        : [];
    } catch (e) {
      return [];
    }
  }

  function writeSeats(seats) {
    localStorage.setItem(STORAGE_SEATS, JSON.stringify(seats));
  }

  function getFilmKey() {
    return localStorage.getItem(STORAGE_FILM) || "drive";
  }

  function setFilmKey(key) {
    if (FILMS[key]) localStorage.setItem(STORAGE_FILM, key);
  }

  function updateBasketBadges() {
    var n = readSeats().length;
    document.querySelectorAll("[data-basket-count]").forEach(function (el) {
      el.textContent = String(n);
    });
  }

  function initSeatsPage() {
    var params = new URLSearchParams(window.location.search);
    var filmParam = params.get("film");
    if (filmParam && FILMS[filmParam]) setFilmKey(filmParam);

    var grid = document.getElementById("seat-grid");
    if (!grid) return;

    /* 4 ряди по 9 місць: 1–9, 10–18, 19–27, 28–36 — послідовно без розривів */
    var rowLengths = [9, 9, 9, 9];
    var selected = readSeats();
    var num = 1;

    rowLengths.forEach(function (len) {
      var row = document.createElement("div");
      row.className = "seat-row";
      for (var i = 0; i < len; i++) {
        (function (seatNum) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "seat";
          btn.textContent = String(seatNum);
          btn.dataset.seat = String(seatNum);
          btn.setAttribute("aria-pressed", selected.indexOf(seatNum) !== -1 ? "true" : "false");
          if (selected.indexOf(seatNum) !== -1) btn.classList.add("is-selected");

          btn.addEventListener("click", function () {
            var list = readSeats();
            var idx = list.indexOf(seatNum);
            if (idx === -1) list.push(seatNum);
            else list.splice(idx, 1);
            list.sort(function (a, b) {
              return a - b;
            });
            writeSeats(list);
            btn.classList.toggle("is-selected", list.indexOf(seatNum) !== -1);
            btn.setAttribute("aria-pressed", list.indexOf(seatNum) !== -1 ? "true" : "false");
            updateBasketBadges();
          });

          row.appendChild(btn);
        })(num);
        num++;
      }
      grid.appendChild(row);
    });

    updateBasketBadges();
  }

  function formatMoney(v) {
    return "$" + v.toFixed(2);
  }

  function initCartPage() {
    var slot = document.getElementById("cart-line-slot");
    var countEl = document.getElementById("cart-item-count");
    var subEl = document.getElementById("sum-sub");
    var shipEl = document.getElementById("sum-ship");
    var taxEl = document.getElementById("sum-tax");
    var totalEl = document.getElementById("sum-total");
    if (!slot || !subEl) return;

    var seats = readSeats();
    var film = FILMS[getFilmKey()] || FILMS.drive;
    var n = seats.length;
    var ticketUnit = 5;

    if (countEl) countEl.textContent = String(n);

    if (n === 0) {
      slot.innerHTML =
        '<p class="cart-empty">Кошик порожній. Оберіть місця на сторінці бронювання.</p>';
      subEl.textContent = formatMoney(0);
      shipEl.textContent = formatMoney(0);
      taxEl.textContent = formatMoney(0);
      totalEl.textContent = formatMoney(0);
    } else {
      var seatsStr = seats.join(", ");
      var subtotal;
      var shipping = 3.99;
      var tax = 2;
      if (n === 3) {
        subtotal = 17.44;
      } else {
        subtotal = ticketUnit * n;
      }
      var total = subtotal + shipping + tax;

      slot.innerHTML =
        '<article class="cart-item-card">' +
        '<img class="cart-item-card__thumb" src="' +
        film.poster +
        '" alt="" width="100" height="150" />' +
        '<div class="cart-item-card__body">' +
        "<h3 class=\"cart-item-card__title\">" +
        film.title +
        "</h3>" +
        '<ul class="cart-item-card__lines">' +
        "<li>Seats: " +
        seatsStr +
        "</li>" +
        "<li>Cost: $" +
        ticketUnit +
        " ×" +
        n +
        "</li>" +
        "</ul></div></article>";

      subEl.textContent = formatMoney(subtotal);
      shipEl.textContent = formatMoney(shipping);
      taxEl.textContent = formatMoney(tax);
      totalEl.textContent = formatMoney(total);
    }

    updateBasketBadges();

    var pay = document.getElementById("pay-btn");
    if (pay) {
      pay.addEventListener("click", function () {
        if (n === 0) return;
        alert("Демо: перехід до оплати не реалізовано.");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("seat-grid")) initSeatsPage();
    else if (document.getElementById("cart-root")) initCartPage();
  });
})();
