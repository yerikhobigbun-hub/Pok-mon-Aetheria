export interface CapacitorConfigShape {
  appId: string;
  appName: string;
  webDir: string;
  server?: {
    androidScheme?: string;
  };
}

const config: CapacitorConfigShape = {
  appId: 'com.aetheria.pokemon',
  appName: 'Pokémon Aetheria',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
