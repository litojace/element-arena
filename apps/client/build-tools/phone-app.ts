/** Whether this build goes inside a phone app (`vite build --mode ios`). */
export const isPhoneApp = (mode: string) =>
  mode === "ios" || mode === "android";
