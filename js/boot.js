// Starts the site in this device's language. English needs its words first, so nothing flashes in Arabic.
import { saved, setLang } from "./lang.js";
const go = () => import("./app.js");
if (saved() === "en") setLang("en").catch(() => { document.documentElement.lang = "ar"; document.documentElement.dir = "rtl"; }).then(go); else go();
