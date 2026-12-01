/** Dijalankan sebelum hydration agar tidak ada kilatan tema yang salah. */
export function ThemeScript({ defaultTheme }: { defaultTheme: "system" | "light" | "dark" }) {
  const code = `(function(){try{var d=document.documentElement,t=null;try{t=localStorage.getItem('kapao-theme')}catch(e){}
if(t!=='light'&&t!=='dark'){t='${defaultTheme}';if(t==='system')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
d.setAttribute('data-theme',t);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion');setTimeout(function(){if(!window.__motionReady)d.classList.remove('motion')},4000)}
}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

export function GlassFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <filter id="kapao-lens" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="3" result="n" />
        <feGaussianBlur in="n" stdDeviation="2" result="b" />
        <feDisplacementMap in="SourceGraphic" in2="b" scale="14" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
