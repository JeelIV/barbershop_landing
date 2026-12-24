{{-- The loader's own styles are in the page, so it is on screen before any file has arrived. See partials/loader. --}}
@php($ahead = array_map(fn ($file) => Vite::asset($file), ['resources/js/world/index.js', 'resources/js/film/director.js', 'resources/js/film/plan.js']))
<style>
    .loader { display: none; }
    .opening .loader, .loader.up { display: grid; }
    .loader {
        position: fixed; inset: 0; z-index: 1000; place-content: center; justify-items: center; height: 100vh; height: 100lvh; padding-bottom: 6vh; box-sizing: border-box;
        color: #f3f5f4; font: 600 1rem/1.4 Archivo, system-ui, sans-serif; text-align: center; touch-action: none; user-select: none; -webkit-user-select: none;
        background: repeating-linear-gradient(#2a3a5a 0 1px, #1b2944 1px 5px, #131e34 38px, #0a1120 44px 46px); will-change: transform; transition: transform 0.9s cubic-bezier(0.7, 0, 0.2, 1);
    }
    .loader::after { content: ''; position: absolute; inset: auto 0 0; height: 14px; background: linear-gradient(#f0d28f, #c69a45 45%, #7d5c22); box-shadow: 0 12px 30px rgb(0 0 0 / 0.5); }
    .loader.up { transform: translateY(-103%); }
    .loader p { margin: 0; }
    .loader-pole { display: grid; justify-items: center; }
    .loader-pole i { width: 62px; height: 17px; border-radius: 9px 9px 4px 4px; background: linear-gradient(90deg, #8a6526, #f3d898 38%, #c69a45 62%, #7d5c22); }
    .loader-pole i:last-child { border-radius: 4px 4px 9px 9px; }
    .loader-glass { position: relative; width: 46px; height: 148px; overflow: hidden; background: #f3f5f4; }
    .loader-glass b { position: absolute; inset: 0; }
    .loader-stripes { bottom: -75px !important; background: repeating-linear-gradient(-45deg, #c63d32 0 14px, #f3f5f4 14px 26px, #2456a6 26px 40px, #f3f5f4 40px 52px); animation: loader-turn 1.3s linear infinite; }
    .loader-empty { background: #0d1628; transform-origin: top; transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.3, 1); }
    .loader-shine { background: linear-gradient(90deg, rgb(4 8 18 / 0.55), transparent 28%, rgb(255 255 255 / 0.38) 42%, transparent 58%, rgb(4 8 18 / 0.6)); }
    .loader-name { margin-top: 1.5rem !important; font-size: 2rem; font-weight: 850; font-stretch: 72%; line-height: 1; }
    .loader-say { margin-top: 0.5rem !important; min-height: 1.4em; color: #c3cde0; }
    .loader-skip { position: absolute; left: 50%; bottom: max(3.6rem, calc(env(safe-area-inset-bottom) + 3rem)); min-height: 46px; padding: 0 1.4rem; translate: -50% 0; border: 1px solid rgb(255 255 255 / 0.45); border-radius: 99px; background: none; color: #fff; font: inherit; cursor: pointer; }
    .loader-skip:focus-visible { outline: 3px solid #dfbb72; outline-offset: 3px; }
    @keyframes loader-turn { to { transform: translateY(-73.54px); } }
    [hidden] { display: none !important; }
    .opening .picks { display: none; } /* its pictures wait until the shop itself has arrived */
    .opening #world { transition: none; }
    /* A still picture of the shop: for a device that cannot draw it, and while it is still on its way. */
    :is(.no3d, .late) .backdrop { background: url('{{ asset('img/shop-wide.webp') }}') 50% 45% / cover, linear-gradient(#6fa8e6, #ffe0bd 60%, #d8cdb9 60%); }
    @media (max-width: 899px) and (orientation: portrait) { :is(.no3d, .late) .backdrop { background-image: url('{{ asset('img/shop-tall.webp') }}'), linear-gradient(#6fa8e6, #ffe0bd 60%, #d8cdb9 60%); } }
    @media (prefers-reduced-motion: reduce) {
        .loader { transition: opacity 0.3s; }
        .loader.up { transform: none; opacity: 0; }
        .loader-stripes { animation: none; }
    }
    @media (max-height: 420px) { .loader-glass { height: 84px; } .loader-name { margin-top: 0.8rem !important; font-size: 1.5rem; } .loader-skip { left: auto; right: 1rem; bottom: 1.6rem; translate: none; } }
    @media (min-width: 900px) and (min-height: 640px) { .loader-pole { zoom: 1.35; } .loader-name { font-size: 2.6rem; } }
    @media print { .loader { display: none !important; } }
</style>
<script>
    document.documentElement.classList.add('js', 'opening');
    /* The shop's files are asked for now, not when the first script gets to them. */
    if (window.WebGL2RenderingContext && !(navigator.connection || {}).saveData) {
        {{ Js::from($ahead) }}.forEach(function (file, i) {
            if (i && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: file }));
        });
    }
</script>
