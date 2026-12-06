export type Lead = {
  id?: string;

  leadType:
    | "ENQUIRY"
    | "TEST_DRIVE"
    | "TRADE_IN"
    | "LOAN_APPLICATION";

  vehicle?: string;

  customerName: string;

  phone: string;

  email?: string;

  notes?: string;

  status:
    | "NEW"
    | "CONTACTED"
    | "QUALIFIED"
    | "WON"
    | "LOST";

  createdAt?: string;
};
