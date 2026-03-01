// Green tech deduction calculation — reusable across legacy and tiered flows
// All values in ore

interface GreenTechRule {
  category: string;
  deduction_percent: number;
  max_per_person: number; // ore
}

interface GreenTechInput {
  solarCost: number;    // ore — total cost of solar-related items
  batteryCost: number;  // ore — total cost of battery-related items
  customerType: "privatperson" | "foretag";
  numOwners: 1 | 2;
  rules: GreenTechRule[];
}

interface GreenTechResult {
  solarDeduction: number;
  batteryDeduction: number;
  totalDeduction: number;
}

export function calculateGreenTechDeduction(input: GreenTechInput): GreenTechResult {
  if (input.customerType !== "privatperson") {
    return { solarDeduction: 0, batteryDeduction: 0, totalDeduction: 0 };
  }

  let solarDeduction = 0;
  let batteryDeduction = 0;

  for (const rule of input.rules) {
    const maxDeduction = rule.max_per_person * input.numOwners;

    if (rule.category === "solpanel" && input.solarCost > 0) {
      solarDeduction = Math.min(
        Math.round(input.solarCost * rule.deduction_percent / 100),
        maxDeduction
      );
    }

    if (rule.category === "batteri" && input.batteryCost > 0) {
      batteryDeduction = Math.min(
        Math.round(input.batteryCost * rule.deduction_percent / 100),
        maxDeduction
      );
    }
  }

  return {
    solarDeduction,
    batteryDeduction,
    totalDeduction: solarDeduction + batteryDeduction,
  };
}
