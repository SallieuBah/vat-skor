export const THEME_KEY = "vat-skor-theme";

/** Runs before first paint (inlined in <head>) so the saved theme never flashes. */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light")document.documentElement.dataset.theme="light"}catch(e){}`;
