// Si el navegador está en otro idioma disponible, se sugiere (sin redirigir a la fuerza).
(function () {
  var idiomas = window.VL_IDIOMAS || {};
  var actual = window.VL_IDIOMA;
  try {
    if (localStorage.getItem("vl-idioma-elegido")) return;
  } catch (e) {}
  var preferidos = (navigator.languages || [navigator.language || ""]).map(function (l) {
    return l.toLowerCase();
  });
  var elegido = null;
  for (var i = 0; i < preferidos.length && !elegido; i++) {
    var p = preferidos[i];
    if (idiomas[p]) elegido = p;
    else if (idiomas[p.split("-")[0]]) elegido = p.split("-")[0];
    else if (p.indexOf("pt") === 0 && idiomas["pt-br"]) elegido = "pt-br";
    else if (p.indexOf("zh") === 0 && idiomas["zh"]) elegido = "zh";
  }
  if (!elegido || elegido === actual) return;
  var aviso = document.createElement("div");
  aviso.className = "sugerencia";
  var enlace = document.createElement("a");
  enlace.href = window.VL_RAIZ + (elegido === "en" ? "" : elegido + "/");
  enlace.textContent = "🌐 " + idiomas[elegido];
  var cerrar = document.createElement("button");
  cerrar.setAttribute("aria-label", "×");
  cerrar.textContent = "×";
  var recordar = function () {
    try {
      localStorage.setItem("vl-idioma-elegido", "1");
    } catch (e) {}
  };
  cerrar.onclick = function () {
    recordar();
    aviso.remove();
  };
  enlace.onclick = recordar;
  aviso.appendChild(enlace);
  aviso.appendChild(cerrar);
  document.body.appendChild(aviso);
})();

// Elegir un idioma en el menú también cuenta como elección.
document.querySelectorAll(".idiomas a").forEach(function (a) {
  a.addEventListener("click", function () {
    try {
      localStorage.setItem("vl-idioma-elegido", "1");
    } catch (e) {}
  });
});
