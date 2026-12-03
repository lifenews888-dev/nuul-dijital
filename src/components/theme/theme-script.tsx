/**
 * Sets the theme class on <html> before the first paint, so a light-mode
 * visitor never sees a dark flash. A visitor's own choice (the toggle) wins;
 * everyone else starts in light.
 */
export const THEME_KEY = "nuul-theme";

const code = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark'){t='light'}var c=document.documentElement.classList;c.remove('light','dark');c.add(t);}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
