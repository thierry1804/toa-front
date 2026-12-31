import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, click, render } from "@/test/renderHelpers";
import { CustomKpiBuilderForm } from "./CustomKpiBuilderForm";
import type { CustomKpiOptions } from "@/types/customKpi";

const options: CustomKpiOptions = {
  entities: ["permit_travail", "plan_prevention"],
  dimensions: {
    permit_travail: ["processus", "statut"],
    plan_prevention: ["statut", "process"],
  },
  statuts: {
    permit_travail: ["BROUILLON", "CLOTURE"],
    plan_prevention: ["VALIDE_HSE"],
  },
  displayTypes: ["table", "bar", "pie"],
};

async function type(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  await act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function choose(select: HTMLSelectElement, value: string) {
  await act(async () => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

afterEach(() => cleanup());

describe("CustomKpiBuilderForm", () => {
  it("switches dimension options when the source entity changes", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { container } = await render(
      <CustomKpiBuilderForm
        isOpen
        onClose={() => {}}
        options={options}
        isSubmitting={false}
        onSubmit={onSubmit}
      />,
    );

    const selects = [...container.querySelectorAll("select")] as HTMLSelectElement[];
    const [entiteSelect, dimensionSelect] = selects;

    expect([...dimensionSelect.options].map((o) => o.value)).toEqual(["processus", "statut"]);

    await choose(entiteSelect, "plan_prevention");

    expect([...dimensionSelect.options].map((o) => o.value)).toEqual(["statut", "process"]);
  });

  it("submits the chosen entity/dimension/metrique/statutFiltre", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { container } = await render(
      <CustomKpiBuilderForm
        isOpen
        onClose={() => {}}
        options={options}
        isSubmitting={false}
        onSubmit={onSubmit}
      />,
    );

    const input = container.querySelector("input") as HTMLInputElement;
    await type(input, "Permis par site");

    const selects = [...container.querySelectorAll("select")] as HTMLSelectElement[];
    const [entiteSelect, dimensionSelect, metriqueSelect, statutSelect] = selects;
    await choose(entiteSelect, "permit_travail");
    await choose(dimensionSelect, "statut");
    await choose(metriqueSelect, "percentage");
    await choose(statutSelect, "CLOTURE");

    const pieButton = [...container.querySelectorAll('button[role="radio"]')].find((b) =>
      b.textContent?.includes("pie"),
    )!;
    await click(pieButton);

    const submitButton = [...container.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("dashboard.customKpi.form.submit"),
    )!;
    await click(submitButton);

    expect(onSubmit).toHaveBeenCalledWith({
      label: "Permis par site",
      entite: "permit_travail",
      dimension: "statut",
      metrique: "percentage",
      statutFiltre: "CLOTURE",
      displayType: "pie",
    });
  });
});
