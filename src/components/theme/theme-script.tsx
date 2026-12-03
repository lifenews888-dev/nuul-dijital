/**
 * Sets the theme class on <html> before the first paint, so a light-mode
 * visitor never sees a dark flash. Stored choice wins; otherwise the
 * operating system's preference; otherwise the brand's dark.
 */
export const THEME_KEY = "nuul-theme";

const code = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}var c=document.documentElement.classList;c.remove('light','dark');c.add(t);}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
