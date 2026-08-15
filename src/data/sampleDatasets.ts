import { Dataset, DataRow } from '../types';
import { profileDataset } from '../lib/dataProfiler';

const salesRows: DataRow[] = [
  { Date: '2026-07-01', Region: 'North', Product_Category: 'Electronics', Product_Name: 'Pro Laptop M3', Units_Sold: 12, Unit_Price: 1200, Revenue: 14400, Discount_Pct: 5, Customer_Segment: 'Corporate', Payment_Method: 'Credit Card', Customer_Rating: 4.8 },
  { Date: '2026-07-02', Region: 'South', Product_Category: 'Electronics', Product_Name: 'Wireless Headset v2', Units_Sold: 45, Unit_Price: 150, Revenue: 6750, Discount_Pct: 10, Customer_Segment: 'Consumer', Payment_Method: 'UPI', Customer_Rating: 4.5 },
  { Date: '2026-07-03', Region: 'East', Product_Category: 'Furniture', Product_Name: 'Ergonomic Desk Chair', Units_Sold: 28, Unit_Price: 320, Revenue: 8960, Discount_Pct: 0, Customer_Segment: 'SMB', Payment_Method: 'Bank Transfer', Customer_Rating: 4.7 },
  { Date: '2026-07-04', Region: 'West', Product_Category: 'Office Supplies', Product_Name: 'Laser Jet Printer', Units_Sold: 15, Unit_Price: 450, Revenue: 6750, Discount_Pct: 15, Customer_Segment: 'Corporate', Payment_Method: 'Credit Card', Customer_Rating: 4.2 },
  { Date: '2026-07-05', Region: 'North', Product_Category: 'Electronics', Product_Name: 'Smart Monitor 27"', Units_Sold: 22, Unit_Price: 380, Revenue: 8360, Discount_Pct: 5, Customer_Segment: 'Consumer', Payment_Method: 'PayPal', Customer_Rating: 4.6 },
  { Date: '2026-07-06', Region: 'South', Product_Category: 'Furniture', Product_Name: 'Standing Executive Desk', Units_Sold: 18, Unit_Price: 850, Revenue: 15300, Discount_Pct: 8, Customer_Segment: 'Corporate', Payment_Method: 'Credit Card', Customer_Rating: 4.9 },
  { Date: '2026-07-07', Region: 'East', Product_Category: 'Electronics', Product_Name: 'Pro Laptop M3', Units_Sold: 30, Unit_Price: 1200, Revenue: 36000, Discount_Pct: 10, Customer_Segment: 'Corporate', Payment_Method: 'Bank Transfer', Customer_Rating: 4.8 },
  { Date: '2026-07-08', Region: 'West', Product_Category: 'Furniture', Product_Name: 'Ergonomic Desk Chair', Units_Sold: 50, Unit_Price: 320, Revenue: 16000, Discount_Pct: 5, Customer_Segment: 'Consumer', Payment_Method: 'UPI', Customer_Rating: 4.4 },
  { Date: '2026-07-09', Region: 'North', Product_Category: 'Office Supplies', Product_Name: 'Ultra Paper Reams', Units_Sold: 120, Unit_Price: 25, Revenue: 3000, Discount_Pct: 0, Customer_Segment: 'SMB', Payment_Method: 'Credit Card', Customer_Rating: 4.1 },
  { Date: '2026-07-10', Region: 'South', Product_Category: 'Electronics', Product_Name: 'Noise Cancel Earbuds', Units_Sold: 85, Unit_Price: 110, Revenue: 9350, Discount_Pct: 12, Customer_Segment: 'Consumer', Payment_Method: 'UPI', Customer_Rating: 4.6 },
  { Date: '2026-07-11', Region: 'East', Product_Category: 'Office Supplies', Product_Name: 'Laser Jet Printer', Units_Sold: 14, Unit_Price: 450, Revenue: 6300, Discount_Pct: 5, Customer_Segment: 'SMB', Payment_Method: 'Bank Transfer', Customer_Rating: 4.3 },
  { Date: '2026-07-12', Region: 'West', Product_Category: 'Electronics', Product_Name: 'Pro Laptop M3', Units_Sold: 25, Unit_Price: 1200, Revenue: 30000, Discount_Pct: 5, Customer_Segment: 'Corporate', Payment_Method: 'Credit Card', Customer_Rating: 4.9 },
  { Date: '2026-07-13', Region: 'North', Product_Category: 'Furniture', Product_Name: 'Standing Executive Desk', Units_Sold: 10, Unit_Price: 850, Revenue: 8500, Discount_Pct: 0, Customer_Segment: 'SMB', Payment_Method: 'PayPal', Customer_Rating: 4.5 },
  { Date: '2026-07-14', Region: 'South', Product_Category: 'Electronics', Product_Name: 'Smart Monitor 27"', Units_Sold: 40, Unit_Price: 380, Revenue: 15200, Discount_Pct: 10, Customer_Segment: 'Corporate', Payment_Method: 'Credit Card', Customer_Rating: 4.7 },
  { Date: '2026-07-15', Region: 'East', Product_Category: 'Furniture', Product_Name: 'Ergonomic Desk Chair', Units_Sold: 35, Unit_Price: 320, Revenue: 11200, Discount_Pct: 5, Customer_Segment: 'Consumer', Payment_Method: 'UPI', Customer_Rating: 4.6 },
  { Date: '2026-07-16', Region: 'West', Product_Category: 'Office Supplies', Product_Name: 'Ultra Paper Reams', Units_Sold: 200, Unit_Price: 25, Revenue: 5000, Discount_Pct: 20, Customer_Segment: 'Corporate', Payment_Method: 'Bank Transfer', Customer_Rating: 4.0 },
  { Date: '2026-07-17', Region: 'North', Product_Category: 'Electronics', Product_Name: 'Wireless Headset v2', Units_Sold: 60, Unit_Price: 150, Revenue: 9000, Discount_Pct: 8, Customer_Segment: 'Consumer', Payment_Method: 'Credit Card', Customer_Rating: 4.5 },
  { Date: '2026-07-18', Region: 'South', Product_Category: 'Electronics', Product_Name: 'Pro Laptop M3', Units_Sold: 38, Unit_Price: 1200, Revenue: 45600, Discount_Pct: 15, Customer_Segment: 'Corporate', Payment_Method: 'Bank Transfer', Customer_Rating: 4.9 },
  { Date: '2026-07-19', Region: 'East', Product_Category: 'Furniture', Product_Name: 'Standing Executive Desk', Units_Sold: 22, Unit_Price: 850, Revenue: 18700, Discount_Pct: 5, Customer_Segment: 'SMB', Payment_Method: 'Credit Card', Customer_Rating: 4.8 },
  { Date: '2026-07-20', Region: 'West', Product_Category: 'Electronics', Product_Name: 'Smart Monitor 27"', Units_Sold: 31, Unit_Price: 380, Revenue: 11780, Discount_Pct: 5, Customer_Segment: 'Consumer', Payment_Method: 'PayPal', Customer_Rating: 4.4 },
  { Date: '2026-07-21', Region: 'North', Product_Category: 'Furniture', Product_Name: 'Ergonomic Desk Chair', Units_Sold: 42, Unit_Price: 320, Revenue: 13440, Discount_Pct: 10, Customer_Segment: 'Corporate', Payment_Method: 'Credit Card', Customer_Rating: 4.6 },
  { Date: '2026-07-22', Region: 'South', Product_Category: 'Office Supplies', Product_Name: 'Laser Jet Printer', Units_Sold: 20, Unit_Price: 450, Revenue: 9000, Discount_Pct: 5, Customer_Segment: 'SMB', Payment_Method: 'UPI', Customer_Rating: 4.2 },
  { Date: '2026-07-23', Region: 'East', Product_Category: 'Electronics', Product_Name: 'Noise Cancel Earbuds', Units_Sold: 95, Unit_Price: 110, Revenue: 10450, Discount_Pct: 10, Customer_Segment: 'Consumer', Payment_Method: 'UPI', Customer_Rating: 4.7 },
  { Date: '2026-07-24', Region: 'West', Product_Category: 'Electronics', Product_Name: 'Pro Laptop M3', Units_Sold: 18, Unit_Price: 1200, Revenue: 21600, Discount_Pct: 0, Customer_Segment: 'Corporate', Payment_Method: 'Bank Transfer', Customer_Rating: 4.9 },
  { Date: '2026-07-25', Region: 'North', Product_Category: 'Furniture', Product_Name: 'Standing Executive Desk', Units_Sold: 15, Unit_Price: 850, Revenue: 12750, Discount_Pct: 5, Customer_Segment: 'SMB', Payment_Method: 'Credit Card', Customer_Rating: 4.6 },
  { Date: '2026-07-26', Region: 'South', Product_Category: 'Electronics', Product_Name: 'Smart Monitor 27"', Units_Sold: 50, Unit_Price: 380, Revenue: 19000, Discount_Pct: 12, Customer_Segment: 'Consumer', Payment_Method: 'PayPal', Customer_Rating: 4.8 },
  { Date: '2026-07-27', Region: 'East', Product_Category: 'Office Supplies', Product_Name: 'Ultra Paper Reams', Units_Sold: 150, Unit_Price: 25, Revenue: 3750, Discount_Pct: 0, Customer_Segment: 'Corporate', Payment_Method: 'Credit Card', Customer_Rating: 4.1 },
  { Date: '2026-07-28', Region: 'West', Product_Category: 'Electronics', Product_Name: 'Wireless Headset v2', Units_Sold: 70, Unit_Price: 150, Revenue: 10500, Discount_Pct: 10, Customer_Segment: 'Consumer', Payment_Method: 'UPI', Customer_Rating: 4.5 },
  { Date: '2026-07-29', Region: 'North', Product_Category: 'Office Supplies', Product_Name: 'Laser Jet Printer', Units_Sold: 12, Unit_Price: 450, Revenue: 5400, Discount_Pct: 5, Customer_Segment: 'SMB', Payment_Method: 'Bank Transfer', Customer_Rating: 4.3 },
  { Date: '2026-07-30', Region: 'South', Product_Category: 'Electronics', Product_Name: 'Pro Laptop M3', Units_Sold: 42, Unit_Price: 1200, Revenue: 50400, Discount_Pct: 10, Customer_Segment: 'Corporate', Payment_Method: 'Credit Card', Customer_Rating: 4.9 },
];

const salaryRows: DataRow[] = [
  { Job_Title: 'AI Research Scientist', Experience_Level: 'Senior', Employment_Type: 'Full-time', Salary_USD: 240000, Company_Location: 'United States', Remote_Ratio: 100, Company_Size: 'Large' },
  { Job_Title: 'Data Engineer', Experience_Level: 'Mid-level', Employment_Type: 'Full-time', Salary_USD: 135000, Company_Location: 'United States', Remote_Ratio: 50, Company_Size: 'Medium' },
  { Job_Title: 'Machine Learning Engineer', Experience_Level: 'Senior', Employment_Type: 'Full-time', Salary_USD: 195000, Company_Location: 'Germany', Remote_Ratio: 100, Company_Size: 'Large' },
  { Job_Title: 'Data Analyst', Experience_Level: 'Entry-level', Employment_Type: 'Full-time', Salary_USD: 82000, Company_Location: 'United States', Remote_Ratio: 0, Company_Size: 'Medium' },
  { Job_Title: 'Data Architect', Experience_Level: 'Executive', Employment_Type: 'Full-time', Salary_USD: 280000, Company_Location: 'United States', Remote_Ratio: 100, Company_Size: 'Large' },
  { Job_Title: 'MLOps Engineer', Experience_Level: 'Mid-level', Employment_Type: 'Full-time', Salary_USD: 145000, Company_Location: 'Canada', Remote_Ratio: 100, Company_Size: 'Medium' },
  { Job_Title: 'Data Analyst', Experience_Level: 'Senior', Employment_Type: 'Full-time', Salary_USD: 128000, Company_Location: 'United Kingdom', Remote_Ratio: 50, Company_Size: 'Small' },
  { Job_Title: 'BI Developer', Experience_Level: 'Mid-level', Employment_Type: 'Full-time', Salary_USD: 110000, Company_Location: 'United States', Remote_Ratio: 0, Company_Size: 'Medium' },
  { Job_Title: 'AI Engineer', Experience_Level: 'Senior', Employment_Type: 'Full-time', Salary_USD: 215000, Company_Location: 'United States', Remote_Ratio: 100, Company_Size: 'Large' },
  { Job_Title: 'Data Scientist', Experience_Level: 'Mid-level', Employment_Type: 'Full-time', Salary_USD: 150000, Company_Location: 'India', Remote_Ratio: 100, Company_Size: 'Large' },
  { Job_Title: 'Data Analyst', Experience_Level: 'Mid-level', Employment_Type: 'Full-time', Salary_USD: 98000, Company_Location: 'United States', Remote_Ratio: 50, Company_Size: 'Medium' },
  { Job_Title: 'AI Research Scientist', Experience_Level: 'Executive', Employment_Type: 'Full-time', Salary_USD: 310000, Company_Location: 'United States', Remote_Ratio: 100, Company_Size: 'Large' },
  { Job_Title: 'Machine Learning Engineer', Experience_Level: 'Entry-level', Employment_Type: 'Full-time', Salary_USD: 105000, Company_Location: 'France', Remote_Ratio: 0, Company_Size: 'Medium' },
  { Job_Title: 'Data Engineer', Experience_Level: 'Senior', Employment_Type: 'Full-time', Salary_USD: 180000, Company_Location: 'United States', Remote_Ratio: 100, Company_Size: 'Medium' },
  { Job_Title: 'Data Scientist', Experience_Level: 'Senior', Employment_Type: 'Full-time', Salary_USD: 175000, Company_Location: 'Germany', Remote_Ratio: 50, Company_Size: 'Large' },
];

export function getSampleDatasets(): Dataset[] {
  const salesMeta = profileDataset(salesRows);
  const salaryMeta = profileDataset(salaryRows);

  return [
    {
      id: 'sample_sales_q3',
      name: 'Sales_Q3_2026.csv',
      fileType: 'csv',
      fileSizeFormatted: '14.2 KB',
      rows: salesRows,
      originalRows: salesRows,
      meta: salesMeta,
      uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    {
      id: 'sample_tech_salaries',
      name: 'Global_Tech_Salaries_2026.xlsx',
      fileType: 'xlsx',
      fileSizeFormatted: '18.6 KB',
      rows: salaryRows,
      originalRows: salaryRows,
      meta: salaryMeta,
      uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ];
}
