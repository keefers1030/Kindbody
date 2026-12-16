// Nationwide partner map (draws the U.S. map and partner dots).
// READ-ONLY REFERENCE, formatted from index.html.
// Loads U.S. geometry from the us-atlas CDN and uses topojson-client.

(function() {
  /* Metro areas from the Atlas network map. Projected with the same Albers USA settings as us-atlas (scale 1300, translate 487.5,305). */
  var CITIES = [
    ["Seattle, WA", 47.61, -122.33, "West"],
    ["Portland, OR", 45.52, -122.68, "West"],
    ["Boise, ID", 43.62, -116.2, "West"],
    ["San Francisco, CA", 37.77, -122.42, "West"],
    ["Salt Lake City, UT", 40.76, -111.89, "West"],
    ["Los Angeles, CA", 34.05, -118.24, "West"],
    ["San Diego, CA", 32.72, -117.16, "West"],
    ["Phoenix, AZ", 33.45, -112.07, "West"],
    ["Denver, CO", 39.74, -104.99, "West"],
    ["Minneapolis, MN", 44.98, -93.27, "Central"],
    ["Milwaukee, WI", 43.04, -87.91, "Central"],
    ["Chicago, IL", 41.88, -87.63, "Central"],
    ["St. Louis, MO", 38.63, -90.2, "Central"],
    ["Detroit, MI", 42.33, -83.05, "Central"],
    ["Cincinnati, OH", 39.1, -84.51, "Central"],
    ["Rogers, AR", 36.33, -94.12, "South"],
    ["Dallas, TX", 32.78, -96.8, "South"],
    ["Austin, TX", 30.27, -97.74, "South"],
    ["Houston, TX", 29.76, -95.37, "South"],
    ["Atlanta, GA", 33.75, -84.39, "South"],
    ["Charlotte, NC", 35.23, -80.84, "South"],
    ["Jacksonville, FL", 30.33, -81.66, "South"],
    ["Orlando, FL", 28.54, -81.38, "South"],
    ["Miami, FL", 25.76, -80.19, "South"],
    ["Washington, DC", 38.91, -77.04, "Northeast"],
    ["Princeton, NJ", 40.36, -74.67, "Northeast"],
    ["New York, NY", 40.71, -74.01, "Northeast"]
  ];
  var R = Math.PI / 180,
    p0 = 29.5 * R,
    p1 = 45.5 * R,
    n = (Math.sin(p0) + Math.sin(p1)) / 2,
    C = 1 + Math.sin(p0) * (2 * n - Math.sin(p0)),
    r0 = Math.sqrt(C) / n;

  function raw(l, f) {
    var r = Math.sqrt(C - 2 * n * Math.sin(f)) / n;
    return [r * Math.sin(l * n), r0 - r * Math.cos(l * n)]
  }
  var c0 = raw(-0.6 * R, 38.7 * R);

  function proj(lat, lon) {
    var p = raw((lon + 96) * R, lat * R);
    return [487.5 + 1300 * (p[0] - c0[0]), 305 - 1300 * (p[1] - c0[1])]
  }

  function ring(r) {
    return "M" + r.map(function(p) {
      return p[0].toFixed(1) + "," + p[1].toFixed(1)
    }).join("L") + "Z"
  }

  function pathOf(g) {
    var c = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    return c.map(function(poly) {
      return poly.map(ring).join("")
    }).join("")
  }
  var NS = "http://www.w3.org/2000/svg",
    atlas = null,
    loading = false;

  function el(t, a, parent) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    if (parent) parent.appendChild(e);
    return e
  }

  function build(box) {
    if (box.querySelector("svg")) return;
    var svg = el("svg", {
      viewBox: "10 15 935 575",
      role: "img",
      "aria-label": "Illustrative map of the Atlas partner network across the U.S."
    }, null);
    var g = el("g", {}, svg);
    topojson.feature(atlas, atlas.objects.states).features.forEach(function(f) {
      if (f.id === "02" || f.id === "15") return;
      el("path", {
        d: pathOf(f.geometry),
        "class": "st"
      }, g)
    });
    var pins = el("g", {}, svg);
    /* Dot positions traced from Atlas's network map image, converted to this map's Albers coordinates. */
    var LOCS = [
      [26.3, 253.5],
      [33, 263.1],
      [32.2, 235.3],
      [42.4, 299.5],
      [44.9, 255.1],
      [53.3, 313.7],
      [55.6, 339.2],
      [63.2, 279.2],
      [69.3, 344.5],
      [77.4, 374.4],
      [78.2, 353.3],
      [80.7, 297.8],
      [83.4, 339.9],
      [88.2, 87.2],
      [90.1, 251],
      [90.5, 363.1],
      [100, 397],
      [103.6, 55.6],
      [106.7, 365.1],
      [115.6, 375],
      [120.7, 43],
      [153.5, 319.1],
      [185.7, 155],
      [190, 299.9],
      [192.9, 375.5],
      [201, 60.8],
      [202.7, 394.3],
      [214.2, 323.2],
      [217, 375.4],
      [226.7, 228.4],
      [237.3, 243.9],
      [242.3, 213.8],
      [245.1, 167.9],
      [286, 116.2],
      [288.9, 78.1],
      [309.3, 351],
      [316, 122.9],
      [333.8, 243.9],
      [339.3, 274.1],
      [343.1, 238.3],
      [346.8, 256.3],
      [352.5, 232.8],
      [357.7, 267.5],
      [377.1, 431.6],
      [389.1, 389.4],
      [395.6, 405.1],
      [440.4, 482.5],
      [442.8, 72.8],
      [453.1, 102.1],
      [453.3, 548.3],
      [457.5, 459.5],
      [458.6, 495.1],
      [463.4, 413.9],
      [464.2, 477.4],
      [464.3, 513],
      [465.5, 444],
      [467.9, 349.2],
      [469.2, 302.3],
      [478.3, 395.2],
      [481.3, 433.2],
      [483.5, 444.4],
      [484.6, 460],
      [489.1, 477.9],
      [493.6, 468],
      [495.1, 411.1],
      [496.4, 334.1],
      [497.1, 438],
      [498.9, 224.2],
      [500, 175.9],
      [504, 512.7],
      [504.9, 471.6],
      [506.2, 425.9],
      [506.5, 101.7],
      [508.3, 74.6],
      [517, 276.2],
      [525.2, 478.7],
      [536.6, 422.1],
      [538.5, 210.3],
      [542.7, 127.1],
      [542.9, 164.3],
      [543.6, 112.4],
      [543.6, 325],
      [546.1, 372],
      [547.2, 146.3],
      [559.7, 358.9],
      [561.7, 276],
      [564.6, 479.7],
      [574.9, 217.9],
      [577.6, 98.4],
      [581, 156],
      [581.4, 473.5],
      [586.2, 505.9],
      [587.4, 140.4],
      [594.7, 220.6],
      [595.5, 299.3],
      [597.1, 472.8],
      [604.4, 355.6],
      [604.9, 432.9],
      [608.4, 484.3],
      [609.7, 309.8],
      [613.8, 448.8],
      [614, 238],
      [615.3, 502.4],
      [615.6, 258.3],
      [615.8, 220],
      [616.1, 138.8],
      [617.2, 469],
      [623, 178.5],
      [625, 240.5],
      [626.9, 218],
      [627.3, 406.7],
      [631, 199],
      [634, 469.5],
      [635, 239.7],
      [633.9, 166.9],
      [636.5, 224.4],
      [643, 146.6],
      [648.8, 258.1],
      [650.8, 228.9],
      [651.9, 467.9],
      [654.6, 347.1],
      [657.2, 273],
      [658.6, 376.3],
      [659.1, 246],
      [661.8, 403.3],
      [661.9, 476],
      [663.5, 214.6],
      [664.7, 336.2],
      [667.5, 258.7],
      [673.2, 294.9],
      [676.1, 200.3],
      [676.2, 431.8],
      [678.4, 227.5],
      [678.8, 140.5],
      [679.7, 474.4],
      [680.2, 337.8],
      [686.3, 461.3],
      [687.5, 370.6],
      [687.8, 285.2],
      [688.5, 387.5],
      [688.8, 186],
      [691.7, 427.9],
      [694, 485.6],
      [694.7, 271.9],
      [697.4, 301.3],
      [701.7, 192.1],
      [702.4, 202.3],
      [702.8, 258.7],
      [703.9, 412.7],
      [705.4, 182],
      [706.6, 347.7],
      [707.3, 389.3],
      [717.4, 246.8],
      [717.4, 463.6],
      [718.3, 400.9],
      [720.9, 478.3],
      [720.6, 192.8],
      [724.6, 229],
      [734.1, 225.6],
      [734.9, 294.8],
      [735, 374.6],
      [735.2, 472.1],
      [735.3, 339.8],
      [737.3, 356.8],
      [741.8, 238.7],
      [743.9, 366],
      [744.5, 223],
      [748.1, 404.4],
      [752.6, 373.1],
      [754.4, 496.4],
      [763.2, 205.9],
      [759.1, 212.2],
      [765.7, 520.1],
      [759.8, 223.6],
      [760.6, 233.8],
      [760.9, 320.6],
      [761.4, 388.1],
      [764.4, 252],
      [764.5, 506.9],
      [765.1, 538.2],
      [768.4, 474.7],
      [768.7, 492.6],
      [769.4, 464.7],
      [773.3, 547.8],
      [770.2, 516.1],
      [771.5, 454.7],
      [774.1, 220.7],
      [775.4, 251.3],
      [777.6, 181.3],
      [777.8, 507.5],
      [778.5, 315.7],
      [780.4, 526.6],
      [782.3, 415.9],
      [784.6, 365.5],
      [788.5, 563.7],
      [788.1, 225.8],
      [788.8, 239.4],
      [786.2, 431.3],
      [790.8, 299.3],
      [792.3, 350.1],
      [793.7, 262.2],
      [795.4, 172.9],
      [796.6, 379.5],
      [798.4, 248.9],
      [799, 520.8],
      [800, 561.1],
      [804.2, 397.8],
      [805.3, 387.8],
      [807.2, 579.2],
      [807.3, 240.2],
      [809.6, 549.2],
      [811.3, 312.6],
      [812.8, 287.9],
      [813.5, 257.4],
      [814.3, 224.7],
      [815.2, 379.2],
      [815.3, 359],
      [817.8, 565.3],
      [820.2, 176.3],
      [821.7, 281.5],
      [822, 265.7],
      [823.4, 210.4],
      [823.9, 231.9],
      [814.6, 390.9],
      [826.9, 242.2],
      [833, 258.3],
      [833.8, 227.8],
      [834.1, 330.6],
      [837.8, 295.8],
      [845.3, 276.1],
      [846, 264.6],
      [846.1, 213.7],
      [857.9, 183.6],
      [858.2, 250.5],
      [862.1, 130.5],
      [867.1, 202.2],
      [867.5, 189.7],
      [868.7, 222.7],
      [882.5, 192.7],
      [885.5, 207.3],
      [883.9, 181.5],
      [885.4, 170.2],
      [895.4, 201.8],
      [899.8, 191.3],
      [902.4, 179],
      [900.5, 201.6],
      [903.8, 168.8],
      [907.6, 153.1],
      [908.2, 187],
      [919.4, 189],
      [920.9, 185.8],
      [933.8, 124.4]
    ];
    var names = {};
    CITIES.forEach(function(c) {
      var xy = proj(c[1], c[2]),
        bi = -1,
        bd = 1e9;
      LOCS.forEach(function(l, i) {
        var d = Math.hypot(l[0] - xy[0], l[1] - xy[1]);
        if (d < bd) {
          bd = d;
          bi = i
        }
      });
      if (bd < 20 && !names[bi]) names[bi] = c[0]
    });
    LOCS.forEach(function(l, i) {
      var pos = el("g", {
          transform: "translate(" + l[0] + "," + l[1] + ")"
        }, pins),
        name = names[i];
      var a = el("g", {
        "class": "kb-pin"
      }, pos);
      if (name) {
        a.setAttribute("tabindex", "0");
        a.setAttribute("aria-label", name)
      }
      if (i % 5 === 0) {
        var h = el("circle", {
          "class": "halo",
          r: "18"
        }, a);
        h.style.animationDelay = ((i % 9) * .35) + "s"
      }
      el("circle", {
        "class": "dot",
        r: "6.5"
      }, a);
      if (name) {
        var left = l[0] > 800 || name === "Milwaukee, WI";
        var t = el("text", {
          x: left ? -14 : 14,
          y: "5",
          "text-anchor": left ? "end" : "start"
        }, a);
        t.textContent = name
      }
      a.style.animationDelay = Math.round(l[0] * 1.6) + "ms";
      a.addEventListener("animationend", function(e) {
        if (e.target === a) a.classList.remove("pop")
      });
    });
    box.appendChild(svg);
    box.classList.add("built");

  }

  function ensure() {
    var box = document.getElementById("kb-map");
    if (!box || box.querySelector("svg")) return;
    if (atlas) return build(box);
    if (loading || !window.topojson) return;
    loading = true;
    fetch("https://cdn.jsdelivr.net/npm/us-atlas@3/states-albers-10m.json").then(function(r) {
      return r.json()
    }).then(function(j) {
      atlas = j;
      ensure()
    }).catch(function() {
      loading = false
    });
  }
  setInterval(ensure, 500);
  document.addEventListener("DOMContentLoaded", ensure);
})();
