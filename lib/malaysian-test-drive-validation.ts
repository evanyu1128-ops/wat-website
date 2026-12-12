export type IdentityType = "MYKAD" | "PASSPORT";

export type LicenceClass =
  | "D"
  | "DA"
  | "B"
  | "B2"
  | "OTHER";

export type TestDriveIdentityInput = {
  identity_type: IdentityType;
  identity_number: string;
  licence_number: string;
  licence_class: LicenceClass;
  licence_expiry: string;
  consent: boolean;
};

export type ValidationResult = {
  valid: boolean;
  errors: string[];
  identity_last4: string | null;
  licence_last4: string | null;
};

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export function normalizeMyKad(value: string): string {
  return value.replace(/[-\s]/g, "");
}

export function validateMyKad(value: string): boolean {
  const number = normalizeMyKad(value);

  if (!/^\d{12}$/.test(number)) {
    return false;
  }

  const yy = Number(number.slice(0, 2));
  const mm = Number(number.slice(2, 4));
  const dd = Number(number.slice(4, 6));

  const currentYear = new Date().getUTCFullYear();

  const century =
    2000 + yy <= currentYear
      ? 2000
      : 1900;

  const year = century + yy;

  const date = new Date(
    Date.UTC(year, mm - 1, dd)
  );

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === mm - 1 &&
    date.getUTCDate() === dd
  );
}

export function validatePassport(value: string): boolean {
  const number = value.trim().toUpperCase();

  return /^[A-Z0-9]{5,20}$/.test(number);
}

export function validateLicenceNumber(value: string): boolean {
  const number = value.trim().toUpperCase();

  return /^[A-Z0-9/-]{5,30}$/.test(number);
}

export function validateTestDriveIdentity(
  input: TestDriveIdentityInput
): ValidationResult {
  const errors: string[] = [];

  const identity = input.identity_number.trim();

  if (input.identity_type === "MYKAD") {
    if (!validateMyKad(identity)) {
      errors.push("Invalid MyKad format or birth date.");
    }
  } else if (input.identity_type === "PASSPORT") {
    if (!validatePassport(identity)) {
      errors.push("Invalid passport format.");
    }
  } else {
    errors.push("Invalid identity type.");
  }

  if (!validateLicenceNumber(input.licence_number)) {
    errors.push("Invalid driving licence number format.");
  }

  if (
    !["D", "DA", "B", "B2", "OTHER"]
      .includes(input.licence_class)
  ) {
    errors.push("Invalid driving licence class.");
  }

  if (!validDate(input.licence_expiry)) {
    errors.push("Invalid driving licence expiry date.");
  } else {
    const today = new Date();
    const todayUTC = Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate()
    );

    if (
      Date.parse(`${input.licence_expiry}T00:00:00Z`) <
      todayUTC
    ) {
      errors.push("Driving licence has expired.");
    }
  }

  if (input.consent !== true) {
    errors.push("Applicant consent is required.");
  }

  const normalizedIdentity =
    input.identity_type === "MYKAD"
      ? normalizeMyKad(identity)
      : identity.toUpperCase();

  const normalizedLicence =
    input.licence_number.trim().toUpperCase();

  return {
    valid: errors.length === 0,
    errors,
    identity_last4:
      normalizedIdentity.length >= 4
        ? normalizedIdentity.slice(-4)
        : null,
    licence_last4:
      normalizedLicence.length >= 4
        ? normalizedLicence.slice(-4)
        : null
  };
}
