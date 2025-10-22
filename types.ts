export interface LineItem {
  id: string;
  description: string;
  value: number;
}

export interface PayslipData {
  companyName: string;
  companyCnpj: string;
  employeeName: string;
  employeePosition: string;
  employeeCpf: string;
  payPeriod: string;
  
  earnings: LineItem[];
  deductions: LineItem[];
  
  totalEarnings: number;
  totalDeductions: number;
  netSalary: number;

  paymentDate: string;
}
