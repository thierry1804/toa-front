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
  displayTypes: ["table", "bar", "pie", "line", "area", "donut"],
  sortOrders: ["valueDesc", "valueAsc", "labelAsc"],
  colorThemes: ["default", "ocean", "sunset", "forest", "mono"],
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
      sortOrder: "valueDesc",
      topN: null,
      colorTheme: "default",
      showDataLabels: false,
    });
  });

  it("submits the chosen sort order, top N, color theme and data labels", async () => {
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
    await type(input, "Top 3 par statut");

    const selects = [...container.querySelectorAll("select")] as HTMLSelectElement[];
    const [, , , , sortOrderSelect] = selects;
    await choose(sortOrderSelect, "labelAsc");

    const topNInput = container.querySelector('input[type="number"]') as HTMLInputElement;
    await type(topNInput, "3");

    const forestButton = [...container.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("forest"),
    )!;
    await click(forestButton);

    const checkbox = container.querySelector('input[type="checkbox"]') as HTMLInputElement;
    await act(async () => {
      checkbox.click();
    });

    const submitButton = [...container.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("dashboard.customKpi.form.submit"),
    )!;
    await click(submitButton);

    expect(onSubmit).toHaveBeenCalledWith({
      label: "Top 3 par statut",
      entite: "permit_travail",
      dimension: "processus",
      metrique: "count",
      statutFiltre: null,
      displayType: "table",
      sortOrder: "labelAsc",
      topN: 3,
      colorTheme: "forest",
      showDataLabels: true,
    });
  });

  it("rejects a top N outside the 1-50 range", async () => {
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
    await type(input, "Label valide");

    const topNInput = container.querySelector('input[type="number"]') as HTMLInputElement;
    await type(topNInput, "999");

    const submitButton = [...container.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("dashboard.customKpi.form.submit"),
    )!;
    await click(submitButton);

    expect(container.textContent).toContain("dashboard.customKpi.form.topNInvalid");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows an explicit error when the label is left blank", async () => {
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

    const submitButton = [...container.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("dashboard.customKpi.form.submit"),
    )!;
    await click(submitButton);

    expect(container.textContent).toContain("dashboard.customKpi.form.labelRequired");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("prefills from the definition being edited and submits the update", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const editing = {
      id: "abc-123",
      label: "Repartition par entreprise",
      entite: "plan_prevention",
      dimension: "process",
      metrique: "count" as const,
      statutFiltre: null,
      displayType: "bar" as const,
      sortOrder: "valueDesc" as const,
      topN: null,
      colorTheme: "default" as const,
      showDataLabels: false,
      createdAt: "2026-01-01T00:00:00+00:00",
    };
    const { container } = await render(
      <CustomKpiBuilderForm
        isOpen
        onClose={() => {}}
        options={options}
        editing={editing}
        isSubmitting={false}
        onSubmit={onSubmit}
      />,
    );

    const input = container.querySelector("input") as HTMLInputElement;
    expect(input.value).toBe("Repartition par entreprise");

    const submitButton = [...container.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("dashboard.customKpi.form.submitEdit"),
    )!;
    await click(submitButton);

    expect(onSubmit).toHaveBeenCalledWith({
      label: "Repartition par entreprise",
      entite: "plan_prevention",
      dimension: "process",
      metrique: "count",
      statutFiltre: null,
      displayType: "bar",
      sortOrder: "valueDesc",
      topN: null,
      colorTheme: "default",
      showDataLabels: false,
    });
  });
});
