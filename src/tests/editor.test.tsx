import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Editor } from "@/components/Editor";
import { ApiError } from "@/lib/session";

afterEach(cleanup);

describe("Editor", () => {
  it("saves prices in minor units and drops an emptied child price", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const pricing = [
      { audience: "FOREIGN", age_group: "ADULT", currency: "USD", amount: 3500 },
      { audience: "LOCAL", age_group: "ADULT", currency: "LKR", amount: 450000 },
      { audience: "FOREIGN", age_group: "CHILD", currency: "USD", amount: 2500 },
    ];
    render(<Editor fields={[{ name: "pricing", label: "Prices", kind: "prices" }]} initial={{ pricing }} onSave={save} />);
    const adult = screen.getByLabelText("Visitor, adult (USD)");
    await userEvent.clear(adult);
    await userEvent.type(adult, "35.5");
    await userEvent.clear(screen.getByLabelText("Visitor, child (USD)"));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(save).toHaveBeenCalled());
    const sent = save.mock.calls[0][0].pricing as typeof pricing;
    expect(sent).toHaveLength(2);
    expect(sent.find((p) => p.audience === "FOREIGN")?.amount).toBe(3550);
  });

  it("shows why saving failed and keeps what was typed", async () => {
    const save = vi.fn().mockRejectedValue(new ApiError("This code is already used", 409));
    render(<Editor fields={[{ name: "code", label: "Code", kind: "text" }]} initial={{}} onSave={save} />);
    await userEvent.type(screen.getByLabelText("Code"), "NEWYEAR");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect((await screen.findByRole("alert")).textContent).toContain("already used");
    expect((screen.getByLabelText("Code") as HTMLInputElement).value).toBe("NEWYEAR");
  });
});
