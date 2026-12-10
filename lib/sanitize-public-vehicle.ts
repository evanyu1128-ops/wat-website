/**
 * Sanitizes vehicle data before returning it publicly.
 *
 * Price hiding is enforced on the server.
 * This is not a substitute for database-level access control.
 */

export function sanitizePublicVehicle<
  T extends {
    show_price: boolean | null;
    price: number | null;
  }
>(vehicle: T): T {
  return {
    ...vehicle,
    price: vehicle.show_price === true
      ? vehicle.price
      : null
  };
}
