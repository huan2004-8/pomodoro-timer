export {};

declare global {
  interface Window {
    electronAPI: {
      getAppPath: () => Promise<string>;
      onTrayAction: (callback: (action: string) => void) => void;
      removeTrayActionListener: () => void;
    };
  }
}
