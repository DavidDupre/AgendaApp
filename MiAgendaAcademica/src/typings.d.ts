declare module '@capacitor/storage' {
  export const Storage: {
    keys(): Promise<{ keys: string[] }>;
    get(options: { key: string }): Promise<{ value: string | null }>;
    set(options: { key: string; value: string }): Promise<void>;
    remove(options: { key: string }): Promise<void>;
  };
  const _default: any;
  export default _default;
}
