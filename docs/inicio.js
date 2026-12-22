/**
 * Se ejecuta antes de pintar la página, para que no parpadee.
 *
 * 1. Marca que hay JavaScript: sin él, la página muestra todo el contenido seguido.
 * 2. Decide dónde empieza: en la habitación, o ya sentado en la terminal si el enlace apunta a una sección o
 *    si solo se recargó la página.
 * 3. Aplica el tema elegido en otra visita.
 */
(() => {
    const raiz = document.documentElement;
    raiz.classList.add("js");

    let sentado = false;
    let tema = null;
    try {
        sentado = sessionStorage.getItem("termita:sentado") === "si";
        tema = localStorage.getItem("termita:tema");
    } catch {
        // Sin almacenamiento (modo privado estricto): se empieza de cero.
    }

    raiz.dataset.vista = sentado || location.hash.length > 1 ? "terminal" : "sala";
    if (tema) raiz.dataset.tema = tema;
})();
