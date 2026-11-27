/* Aurora Glass: behaviour. Everything here is progressive enhancement. */
(function () {
	"use strict";
	var root = document.documentElement;
	var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
	var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
	var STORAGE_KEY = "site-theme";

	/* ---- Theme toggle (View Transition iris when available) ---- */
	var toggle = document.getElementById("theme-toggle");
	function label() {
		var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
		toggle.setAttribute("aria-label", "Switch to " + next + " theme");
	}
	function apply(t) {
		root.setAttribute("data-theme", t);
		var tc = document.getElementById("tc");
		if (tc) { tc.setAttribute("content", t === "dark" ? "#090914" : "#f3f1fb"); }
		try { localStorage.setItem(STORAGE_KEY, t); } catch (e) { }
		label();
	}
	if (toggle) {
		label();
		toggle.addEventListener("click", function () {
			var flip = function () {
				var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
				apply(next);
			};
			if (!document.startViewTransition || reduce.matches) { flip(); return; }
			var r = toggle.getBoundingClientRect();
			root.style.setProperty("--vx", (r.left + r.width / 2) + "px");
			root.style.setProperty("--vy", (r.top + r.height / 2) + "px");
			var vt = document.startViewTransition(flip);
			var noop = function () { };
			if (vt && vt.ready) { vt.ready.catch(noop); vt.finished.catch(noop); }
		});
	}

	/* ---- Nav: active section, sliding pill, smooth in-page scroll ---- */
	var nav = document.querySelector(".nav");
	var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
	var secs = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
	var current = -2;
	var locked = -1; // index kept active after a click / deep link until the visitor scrolls on their own

	function movePill(i) {
		if (i < 0) { nav.classList.remove("has-active"); return; }
		var a = links[i];
		nav.style.setProperty("--x", a.offsetLeft + "px");
		nav.style.setProperty("--w", a.offsetWidth + "px");
		nav.classList.add("has-active");
	}
	function spy() {
		var idx = -1;
		var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
		for (var i = 0; i < secs.length; i++) {
			var m = parseFloat(getComputedStyle(secs[i]).scrollMarginTop) || 0;
			var top = secs[i].getBoundingClientRect().top;
			if (atBottom ? top < window.innerHeight - 120 : top <= m + 48) { idx = i; }
		}
		if (locked >= 0) { idx = locked; }
		if (idx === current) { return; }
		current = idx;
		links.forEach(function (a, i) {
			if (i === idx) { a.setAttribute("aria-current", "location"); } else { a.removeAttribute("aria-current"); }
		});
		movePill(idx);
	}
	function unlock() { if (locked >= 0) { locked = -1; spy(); } }

	// Smooth scroll only on clicks, so a reload keeps the scroll position.
	Array.prototype.slice.call(document.querySelectorAll(".nav a, .brand")).forEach(function (a) {
		a.addEventListener("click", function (e) {
			var id = a.getAttribute("href");
			var target = document.querySelector(id);
			if (!target) { return; }
			e.preventDefault();
			locked = links.indexOf(a);
			target.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
			if (window.history && history.pushState) {
				if (window.location.hash === id) { history.replaceState(null, "", id); } else { history.pushState(null, "", id); }
			}
			spy();
		});
	});
	window.addEventListener("wheel", unlock, { passive: true });
	window.addEventListener("touchmove", unlock, { passive: true });
	window.addEventListener("pointerdown", unlock);
	window.addEventListener("keydown", function (e) {
		if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab"].indexOf(e.key) !== -1) { unlock(); }
	});
	window.addEventListener("focusin", function (e) {
		if (e.target && e.target.closest && !e.target.closest(".nav")) { unlock(); }
	});

	// Lock to a hash only when that section is really at the top (not after a restored scroll position).
	function lockFromHash() {
		locked = -1;
		for (var i = 0; i < links.length; i++) {
			if (links[i].getAttribute("href") === window.location.hash) {
				var m = parseFloat(getComputedStyle(secs[i]).scrollMarginTop) || 0;
				if (Math.abs(secs[i].getBoundingClientRect().top - m) < 120) { locked = i; }
			}
		}
	}
	window.addEventListener("popstate", function () {
		lockFromHash();
		spy();
	});
	window.addEventListener("scroll", spy, { passive: true });
	window.addEventListener("resize", function () { movePill(current); });
	if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { movePill(current); }); }
	lockFromHash();
	spy();

	/* ---- Decorative skills marquee, built from the real list ---- */
	var mq = document.getElementById("marquee");
	if (mq) {
		var names = Array.prototype.map.call(document.querySelectorAll(".chips li"), function (li) { return li.textContent.trim(); });
		var half = Math.ceil(names.length / 2);
		[names.slice(0, half), names.slice(half)].forEach(function (row) {
			var track = document.createElement("div");
			track.className = "marquee__track";
			row.concat(row).forEach(function (n) {
				var s = document.createElement("span");
				s.textContent = n;
				track.appendChild(s);
			});
			mq.appendChild(track);
		});
	}

	/* ---- Reveal fallback for browsers without scroll-driven animations ---- */
	var sda = window.CSS && CSS.supports && CSS.supports("animation-timeline: view()");
	var rvs = document.querySelectorAll(".rv");
	if (!sda && "IntersectionObserver" in window) {
		var io = new IntersectionObserver(function (entries) {
			entries.forEach(function (e) {
				if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
			});
		}, { rootMargin: "0px 0px -8% 0px" });
		Array.prototype.forEach.call(rvs, function (el) { io.observe(el); });
	} else if (!sda) {
		Array.prototype.forEach.call(rvs, function (el) { el.classList.add("in"); });
	}

	/* ---- Pointer effects: spotlight, tilt, magnetic buttons ---- */
	if (fine.matches) {
		var glow = document.querySelector(".cursor-glow");
		var gx = 0, gy = 0, raf = 0;
		document.addEventListener("pointermove", function (e) {
			gx = e.clientX; gy = e.clientY;
			var card = e.target.closest && e.target.closest(".card");
			if (card) {
				var r = card.getBoundingClientRect();
				card.style.setProperty("--mx", (e.clientX - r.left) + "px");
				card.style.setProperty("--my", (e.clientY - r.top) + "px");
			}
			if (!raf && glow) {
				raf = requestAnimationFrame(function () {
					raf = 0;
					glow.style.transform = "translate3d(" + gx + "px," + gy + "px,0)";
					glow.classList.add("on");
				});
			}
		}, { passive: true });
		document.addEventListener("pointerleave", function () { if (glow) { glow.classList.remove("on"); } });

		if (!reduce.matches) {
			Array.prototype.forEach.call(document.querySelectorAll("[data-tilt]"), function (el) {
				el.addEventListener("pointermove", function (e) {
					var r = el.getBoundingClientRect();
					var px = (e.clientX - r.left) / r.width - .5;
					var py = (e.clientY - r.top) / r.height - .5;
					el.style.transition = "transform .1s linear";
					el.style.setProperty("--ry", (px * 9).toFixed(2) + "deg");
					el.style.setProperty("--rx", (-py * 9).toFixed(2) + "deg");
				});
				el.addEventListener("pointerleave", function () {
					el.style.transition = "";
					el.style.setProperty("--ry", "0deg");
					el.style.setProperty("--rx", "0deg");
				});
			});
			Array.prototype.forEach.call(document.querySelectorAll("[data-magnetic]"), function (el) {
				el.addEventListener("pointermove", function (e) {
					var r = el.getBoundingClientRect();
					el.style.setProperty("--tx", ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + "px");
					el.style.setProperty("--ty", ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + "px");
				});
				el.addEventListener("pointerleave", function () {
					el.style.setProperty("--tx", "0px");
					el.style.setProperty("--ty", "0px");
				});
			});
		}
	}
})();
