import { describe, expect, it } from "vitest";
import { payload, type FieldSpec } from "@/lib/fields";
import { shiftMonth, toMajor, toMinor, whatsapp } from "@/lib/format";
import { can, homeFor, manageableRoles } from "@/lib/roles";

describe("money", () => {
  it("keeps cents exact", () => {
    expect([toMinor("19.99"), toMinor("4500"), toMinor("0.1"), toMinor("")]).toEqual([1999, 450000, 10, 0]);
    expect([toMajor(1999), toMajor(450000), toMajor(0)]).toEqual(["19.99", "4500", ""]);
  });
});

describe("roles", () => {
  it("lets only a Super Admin manage Admins", () => {
    expect(manageableRoles("SUPER_ADMIN")).toContain("ADMIN");
    expect(manageableRoles("ADMIN")).toEqual(["CONTENT_EDITOR", "BOOKING_AGENT"]);
    expect(manageableRoles("CONTENT_EDITOR")).toEqual([]);
  });
  it("separates content from bookings", () => {
    expect([can("CONTENT_EDITOR", "bookings"), can("BOOKING_AGENT", "content"), can("BOOKING_AGENT", "admin")]).toEqual([false, false, false]);
    expect([homeFor("CONTENT_EDITOR"), homeFor("BOOKING_AGENT")]).toEqual(["/content", "/"]);
  });
});

describe("payload", () => {
  const fields: FieldSpec[] = [
    { name: "n", label: "", kind: "number" },
    { name: "l", label: "", kind: "lines" },
    { name: "kept", label: "", kind: "lines" },
    { name: "d", label: "", kind: "date" },
    { name: "i", label: "", kind: "items", max: 3 },
  ];
  it("sends only what is on the form, in the shape the API expects", () => {
    const values = { id: "x", n: "", l: " a \n\n b", kept: ["c"], d: "2027-01-02T00:00:00", i: [{ title: " " }, { title: "T" }] };
    expect(payload(fields, values)).toEqual({ n: 0, l: ["a", "b"], kept: ["c"], d: "2027-01-02", i: [{ title: "T" }] });
  });
});

describe("dates and links", () => {
  it("moves across years", () => expect([shiftMonth("2026-12", 1), shiftMonth("2027-01", -1)]).toEqual(["2027-01", "2026-12"]));
  it("adds the country code", () => expect(whatsapp("077 123 4567", "Hi")).toBe("https://wa.me/94771234567?text=Hi"));
});
