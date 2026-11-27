export const THEME_KEY = "shusseki-theme";

// 読み込み直後のちらつき防止用（layout の <head> で、画面を描く前に実行）
export const THEME_BOOT_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
