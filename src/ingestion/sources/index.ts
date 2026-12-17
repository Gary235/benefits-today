import type { SourceAdapter } from "../types";
import { galicia } from "./galicia";
import { modo } from "./modo";
import { nacion } from "./nacion";
import { osde } from "./osde";
import { provincia } from "./provincia";
import { mercadopago } from "./mercadopago";
import { bbva, deel, naranjax, santander } from "./skipped";

export const ADAPTERS: SourceAdapter[] = [galicia, santander, bbva, nacion, provincia, mercadopago, modo, naranjax, osde, deel];
