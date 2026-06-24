import type { PlannerXchangeManifest, ShellRuntimeContext } from "./plannerxchange";
import { TransactionFlow } from "./components/TransactionFlow";

export function App(_: {
  context: ShellRuntimeContext;
  manifest: PlannerXchangeManifest;
}): JSX.Element {
  return <TransactionFlow />;
}
