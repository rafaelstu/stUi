import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MonthYearPicker } from "./month-year-picker";

const meta = {
  title: "Inputs/MonthYearPicker",
  component: MonthYearPicker,
  args: { initial: new Date(2024, 4, 1), onPick: fn(), onCancel: fn(), autoFocus: false },
} satisfies Meta<typeof MonthYearPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const ComLimites: Story = { args: { minDate: new Date(2023, 6, 1), maxDate: new Date(2025, 5, 30) } };
