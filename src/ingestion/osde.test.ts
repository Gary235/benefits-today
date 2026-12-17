import { describe, expect, it } from "vitest";
import { parseFlight } from "./sources/osde";

describe("osde flight parser", () => {
  it("extracts benefit objects from the embedded Next.js payload", () => {
    const obj = { id: 7, title: "15%", subtitle: "de descuento", detail: "x {y} \"q\"", shop: { id: 1, name: "Tienda", category: { id: 9, name: "Alimentación saludable" } }, endDate: "2027-01-01" };
    const payload = `junk,${JSON.stringify(obj)},more`;
    const html = `<script>self.__next_f.push([1,${JSON.stringify(payload)}])</script>`;
    const r = parseFlight(html);
    expect(r).toHaveLength(1);
    expect(r[0].shop?.name).toBe("Tienda");
    expect(r[0].detail).toContain("{y}");
  });
});
