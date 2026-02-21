const C = { reset:'\x1b[0m', dim:'\x1b[2m', green:'\x1b[32m', yellow:'\x1b[33m', red:'\x1b[31m', cyan:'\x1b[36m', magenta:'\x1b[35m' };
const ts = () => new Date().toISOString().replace('T',' ').slice(0,19);
export const logger = {
  info: msg => console.log(`${C.dim}[${ts()}]${C.reset} ${C.green}INFO${C.reset}  ${msg}`),
  warn: msg => console.log(`${C.dim}[${ts()}]${C.reset} ${C.yellow}WARN${C.reset}  ${msg}`),
  error: msg => console.log(`${C.dim}[${ts()}]${C.reset} ${C.red}ERROR${C.reset} ${msg}`),
  debug: msg => { if(process.env.DEBUG) console.log(`${C.dim}[${ts()}]${C.reset} ${C.cyan}DEBUG${C.reset} ${msg}`); },
  trade: msg => console.log(`${C.dim}[${ts()}]${C.reset} ${C.magenta}TRADE${C.reset} ${msg}`),
};
export default logger;
