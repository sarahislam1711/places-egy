// Both languages registered up front, for the server, build scripts and tests
// (14 Dec). The browser loads them on demand instead (lib/intl/load.ts).
import { INTL, registerIntl } from "./index";
import { ZH } from "./zh";
import { TR } from "./tr";

registerIntl("zh", ZH);
registerIntl("tr", TR);

export * from "./index";
export { INTL };
