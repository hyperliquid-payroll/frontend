// Typed client for payroll_vault (contracts/payroll_vault/src/lib.rs).
// Method names/argument order mirror that contract exactly.
import { nativeToScVal, xdr } from "@stellar/stellar-sdk";

import { config } from "./config";
import { invokeCall, simulateCall } from "./contract";
import {
  addressToScVal,
  i128ToScVal,
  scValToAddress,
  scValToAddressList,
  scValToBool,
  scValToI128String,
} from "./scval";

function contractId(): string {
  if (!config.vaultContractId) {
    throw new Error("NEXT_PUBLIC_PAYROLL_VAULT_CONTRACT_ID is not configured");
  }
  return config.vaultContractId;
}

export interface EmployeeInfo {
  employer: string;
  ratePerSecond: string;
  lastClaimTime: number;
}

export function decodeEmployeeInfo(val: xdr.ScVal): EmployeeInfo {
  // Employee is a #[contracttype] struct; stellar-sdk decodes it as a
  // Map keyed by field name.
  const map = val.map() ?? [];
  const get = (key: string) => map.find((entry) => entry.key().sym()?.toString() === key)?.val();

  const employerVal = get("employer");
  const rateVal = get("rate_per_second");
  const lastClaimVal = get("last_claim_time");
  if (!employerVal || !rateVal || !lastClaimVal) {
    throw new Error("unexpected Employee shape returned from contract");
  }

  return {
    employer: scValToAddress(employerVal),
    ratePerSecond: scValToI128String(rateVal),
    lastClaimTime: Number(lastClaimVal.u64().toString()),
  };
}

export async function registerEmployer(employer: string): Promise<void> {
  await invokeCall(contractId(), "register_employer", [addressToScVal(employer)], employer);
}

export async function deposit(employer: string, amount: string): Promise<void> {
  await invokeCall(
    contractId(),
    "deposit",
    [addressToScVal(employer), i128ToScVal(amount)],
    employer,
  );
}

export async function employerBalance(employer: string, source: string): Promise<string> {
  const result = await simulateCall(
    contractId(),
    "employer_balance",
    [addressToScVal(employer)],
    source,
  );
  return scValToI128String(result);
}

export async function registerEmployee(
  employer: string,
  employee: string,
  ratePerSecond: string,
): Promise<void> {
  await invokeCall(
    contractId(),
    "register_employee",
    [addressToScVal(employer), addressToScVal(employee), i128ToScVal(ratePerSecond)],
    employer,
  );
}

export async function updateEmployeeRate(
  employer: string,
  employee: string,
  newRatePerSecond: string,
): Promise<void> {
  await invokeCall(
    contractId(),
    "update_employee_rate",
    [addressToScVal(employer), addressToScVal(employee), i128ToScVal(newRatePerSecond)],
    employer,
  );
}

export async function removeEmployee(caller: string, employee: string): Promise<void> {
  await invokeCall(
    contractId(),
    "remove_employee",
    [addressToScVal(caller), addressToScVal(employee)],
    caller,
  );
}

export async function employeeInfo(employee: string, source: string): Promise<EmployeeInfo> {
  const result = await simulateCall(contractId(), "employee_info", [addressToScVal(employee)], source);
  return decodeEmployeeInfo(result);
}

/** On-chain employee roster for `employer`, independent of whether the
 * off-chain indexer (backend's listEmployeesForEmployer) is caught up. */
export async function listEmployees(employer: string, source: string): Promise<string[]> {
  const result = await simulateCall(contractId(), "list_employees", [addressToScVal(employer)], source);
  return scValToAddressList(result);
}

export async function claimable(employee: string, source: string): Promise<string> {
  const result = await simulateCall(contractId(), "claimable", [addressToScVal(employee)], source);
  return scValToI128String(result);
}

/** Returns the net amount actually paid out (gross accrual minus the protocol fee). */
export async function claim(employee: string): Promise<string> {
  const result = await invokeCall(contractId(), "claim", [addressToScVal(employee)], employee);
  if (!result) throw new Error("claim did not return a payout amount");
  return scValToI128String(result);
}

export async function allocateToYield(employer: string, amount: string): Promise<string> {
  const result = await invokeCall(
    contractId(),
    "allocate_to_yield",
    [addressToScVal(employer), i128ToScVal(amount)],
    employer,
  );
  if (!result) throw new Error("allocate_to_yield did not return shares minted");
  return scValToI128String(result);
}

export async function divestFromYield(employer: string, shares: string): Promise<string> {
  const result = await invokeCall(
    contractId(),
    "divest_from_yield",
    [addressToScVal(employer), i128ToScVal(shares)],
    employer,
  );
  if (!result) throw new Error("divest_from_yield did not return an amount");
  return scValToI128String(result);
}

export async function employerYieldValue(employer: string, source: string): Promise<string> {
  const result = await simulateCall(
    contractId(),
    "employer_yield_value",
    [addressToScVal(employer)],
    source,
  );
  return scValToI128String(result);
}

export async function isPaused(source: string): Promise<boolean> {
  const result = await simulateCall(contractId(), "is_paused", [], source);
  return scValToBool(result);
}

export async function setPaused(admin: string, paused: boolean): Promise<void> {
  await invokeCall(
    contractId(),
    "set_paused",
    [nativeToScVal(paused, { type: "bool" })],
    admin,
  );
}

export async function admin(source: string): Promise<string> {
  const result = await simulateCall(contractId(), "admin", [], source);
  return scValToAddress(result);
}

export async function transferAdmin(currentAdmin: string, newAdmin: string): Promise<void> {
  await invokeCall(
    contractId(),
    "transfer_admin",
    [addressToScVal(newAdmin)],
    currentAdmin,
  );
}

export async function feeBps(source: string): Promise<string> {
  const result = await simulateCall(contractId(), "fee_bps", [], source);
  return scValToI128String(result);
}

export async function setFeeBps(admin: string, bps: string): Promise<void> {
  await invokeCall(contractId(), "set_fee_bps", [i128ToScVal(bps)], admin);
}

export async function feesAccrued(source: string): Promise<string> {
  const result = await simulateCall(contractId(), "fees_accrued", [], source);
  return scValToI128String(result);
}

export async function withdrawFees(admin: string, to: string): Promise<string> {
  const result = await invokeCall(contractId(), "withdraw_fees", [addressToScVal(to)], admin);
  if (!result) throw new Error("withdraw_fees did not return an amount");
  return scValToI128String(result);
}

export async function setYieldPool(admin: string, pool: string): Promise<void> {
  await invokeCall(contractId(), "set_yield_pool", [addressToScVal(pool)], admin);
}

export async function yieldPool(source: string): Promise<string> {
  const result = await simulateCall(contractId(), "yield_pool", [], source);
  return scValToAddress(result);
}
