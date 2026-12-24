// Masque les évènements dont la date est passée (le site est aussi reconstruit chaque nuit).
(function () {
  var d = new Date(), aujourdhui = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  document.querySelectorAll('.evt-carte[data-date]').forEach(function (c) {
    if (c.dataset.date && c.dataset.date.slice(0, 10) < aujourdhui) c.remove();
  });
  document.querySelectorAll('.evt-grille[data-max]').forEach(function (g) {
    [].slice.call(g.children, +g.dataset.max).forEach(function (c) { c.remove(); });
  });
  var vide = document.getElementById('agenda-vide'), liste = document.getElementById('agenda');
  if (vide && liste && !liste.children.length) vide.hidden = false;
})();
