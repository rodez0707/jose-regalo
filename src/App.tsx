import { useCallback, useState } from 'react';
import { useTheme } from './application/useTheme';
import { BOUQUET_CONFIG } from './data/bouquetConfig';
import { hapticsAdapter } from './infrastructure/hapticsAdapter';
import { themeStorageAdapter } from './infrastructure/themeStorageAdapter';
import { BouquetExperience } from './ui/components/BouquetExperience';
import { WelcomeScreen } from './ui/components/WelcomeScreen';

export function App() {
  const { theme, toggleTheme } = useTheme(BOUQUET_CONFIG.defaultTheme, themeStorageAdapter);
  const [hasEntered, setHasEntered] = useState(false);

  const handleEnterGarden = useCallback(() => {
    hapticsAdapter.triggerSelection();
    setHasEntered(true);
  }, []);

  if (!hasEntered) {
    return (
      <WelcomeScreen
        copy={BOUQUET_CONFIG.welcome}
        theme={theme}
        onToggleTheme={toggleTheme}
        onEnter={handleEnterGarden}
      />
    );
  }

  return (
    <BouquetExperience
      config={BOUQUET_CONFIG}
      theme={theme}
      haptics={hapticsAdapter}
      onToggleTheme={toggleTheme}
    />
  );
}

export default App;
