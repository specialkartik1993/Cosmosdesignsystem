import { ComponentPage, Showcase } from './ComponentPage';
import { Badge, Button, Progress, Switch, Text, ThemeProvider, useCosmosTheme, type ThemeName } from '../../components/ui';

function Switcher() {
  const { theme, setTheme, themes } = useCosmosTheme();
  return (
    <div className="w-full space-y-6">
      <div role="group" aria-label="Theme" className="flex flex-wrap gap-2">
        {(Object.keys(themes) as ThemeName[]).map((id) => (
          <Button key={id} size="sm" variant={theme === id ? 'default' : 'outline'} aria-pressed={theme === id} onClick={() => setTheme(id)}>{themes[id].label}</Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button>Primary</Button>
        <Button variant="soft">Soft</Button>
        <Badge>Badge</Badge>
        <Switch defaultChecked aria-label="Example switch" />
        <Progress value={60} className="w-40" aria-label="Example progress" />
      </div>
      <Text variant="muted">The whole page changes, because dialogs and popovers render outside the component tree. Leaving the page restores the default.</Text>
    </div>
  );
}

export function ThemeProviderPage() {
  return (
    <ComponentPage title="ThemeProvider" description="Ten colour themes in the package, or bring your own tokens. Text on primary and accent meets WCAG AA in light and dark." badge="New" imports={['ThemeProvider']}>
      <Showcase title="Switch themes" description="Read and change the theme anywhere with useCosmosTheme."
        code={`<ThemeProvider defaultTheme="deep-ocean" storageKey="app-theme">
  <App />
</ThemeProvider>

const { theme, setTheme, themes } = useCosmosTheme();`}>
        <ThemeProvider><Switcher /></ThemeProvider>
      </Showcase>
      <Showcase title="Your own theme, and dark mode" description="Any token from the stylesheet can be set. Add defaultMode only if nothing else, such as next-themes, manages the dark class."
        code={`<ThemeProvider
  defaultMode="system"
  defaultTheme={{
    light: { primary: "#0f766e", "primary-foreground": "#ffffff", ring: "#0f766e" },
    dark: { primary: "#5eead4", "primary-foreground": "#0a0a0f", ring: "#5eead4" },
  }}
>
  <App />
</ThemeProvider>`}>
        <Text variant="muted">Check your own colours for contrast: only the built-in themes are tested.</Text>
      </Showcase>
    </ComponentPage>
  );
}
