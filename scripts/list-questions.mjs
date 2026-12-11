// Prints a bank's playable questions compactly, for estimating pick rates by hand (or by a model):
//   <n>|<question>|<answer en>/<answer ar>; ...      (answers in the order the estimate must follow)
import { pathToFileURL } from "node:url";
const id = process.argv[2], from = +process.argv[3] || 0, count = +process.argv[4] || 9999;
const { QUESTIONS } = await import(pathToFileURL(`js/data/${id}.js`).href);
QUESTIONS.slice(from, from + count).forEach((Q, i) => console.log(`${from + i}|${Q.q}|${Q.a.map(a => a[1]).join("; ")}`));
