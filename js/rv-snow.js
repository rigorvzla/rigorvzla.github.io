/*
 * RigorVzla · Nieve navideña
 * Se muestra automáticamente del 1 de noviembre al 31 de diciembre
 * (hora local del visitante) y desaparece al terminar la temporada.
 * Usa la librería magic-snowflakes (MIT) incluida en snowflakes.min.js.
 */
(function () {
    'use strict';

    var snowfall = null;
    var checkTimer = 0;

    function isSeason(date) {
        var month = (date || new Date()).getMonth(); // 0 = enero, 10 = noviembre, 11 = diciembre
        return month === 10 || month === 11;
    }

    function start() {
        if (snowfall || typeof window.Snowflakes !== 'function') {
            return;
        }

        // Respeta la preferencia de movimiento reducido del sistema.
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        var compact = window.matchMedia('(max-width: 640px)').matches;

        snowfall = new window.Snowflakes({
            color: '#dce9ff',
            count: compact ? 28 : 58,
            minSize: 5,
            maxSize: 17,
            minOpacity: 0.32,
            maxOpacity: 0.9,
            speed: 0.9,
            wind: true,
            rotation: true,
            zIndex: 90
        });
    }

    function stop() {
        if (!snowfall) {
            return;
        }

        snowfall.destroy();
        snowfall = null;
    }

    function sync() {
        if (isSeason()) {
            start();
            return;
        }

        stop();
    }

    window.rvSnow = {
        start: start,
        stop: stop,
        sync: sync,
        isSeason: isSeason
    };

    function boot() {
        sync();

        // Revisa cada hora: si la web queda abierta al cambiar de día o de mes,
        // la nieve se retira sola al terminar diciembre.
        checkTimer = window.setInterval(sync, 60 * 60 * 1000);

        // Reajusta la cantidad de copos al redimensionar (solo en temporada).
        var resizeTimer = 0;
        window.addEventListener('resize', function () {
            if (!isSeason()) {
                return;
            }

            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(function () {
                stop();
                start();
            }, 260);
        }, { passive: true });

        document.addEventListener('visibilitychange', function () {
            if (!document.hidden) {
                sync();
            }
        });

        window.addEventListener('pagehide', function () {
            if (checkTimer) {
                window.clearInterval(checkTimer);
            }
        }, { once: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
