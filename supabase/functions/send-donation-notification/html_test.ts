import { assertEquals } from "jsr:@std/assert@1";
import { escapeHtml } from "./html.ts";

Deno.test("escapes donor-provided text before it is used in notification HTML", () => {
  assertEquals(
    escapeHtml('<img src=x onerror="alert(1)"> & donor'),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; donor",
  );
});