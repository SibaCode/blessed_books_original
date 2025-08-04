import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getTithes, getOfferings, getDonations } from '@/lib/storage';
import { FileText, Download, TrendingUp, DollarSign } from 'lucide-react';
import html2pdf from 'html2pdf.js';

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const currentYear = new Date().getFullYear();
const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

interface MonthlySummaryData {
  month: number;
  monthName: string;
  tithes: number;
  offerings: number;
  donations: number;
  total: number;
}

export default function MonthlySummary() {
  const [selectedYear, setSelectedYear] = useState<string>(currentYear.toString());
  const [summaryData, setSummaryData] = useState<MonthlySummaryData[]>([]);

  useEffect(() => {
    calculateSummary();
  }, [selectedYear]);

  const calculateSummary = () => {
    const year = parseInt(selectedYear);
    const tithes = getTithes().filter(t => t.year === year);
    const offerings = getOfferings().filter(o => new Date(o.date).getFullYear() === year);
    const donations = getDonations().filter(d => new Date(d.date).getFullYear() === year);

    const monthlyData: MonthlySummaryData[] = months.map((monthName, index) => {
      const month = index + 1;
      
      const monthTithes = tithes
        .filter(t => t.month === month)
        .reduce((sum, t) => sum + t.amount, 0);
      
      const monthOfferings = offerings
        .filter(o => new Date(o.date).getMonth() + 1 === month)
        .reduce((sum, o) => sum + o.amount, 0);
      
      const monthDonations = donations
        .filter(d => new Date(d.date).getMonth() + 1 === month)
        .reduce((sum, d) => sum + d.amount, 0);

      const total = monthTithes + monthOfferings + monthDonations;

      return {
        month,
        monthName,
        tithes: monthTithes,
        offerings: monthOfferings,
        donations: monthDonations,
        total,
      };
    });

    setSummaryData(monthlyData);
  };

  const yearlyTotals = summaryData.reduce(
    (acc, month) => ({
      tithes: acc.tithes + month.tithes,
      offerings: acc.offerings + month.offerings,
      donations: acc.donations + month.donations,
      total: acc.total + month.total,
    }),
    { tithes: 0, offerings: 0, donations: 0, total: 0 }
  );

  const generatePDF = () => {
    const element = document.getElementById('summary-report');
    const opt = {
      margin: 1,
      filename: `church-financial-summary-${selectedYear}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
  };

  const averageMonthly = {
    tithes: yearlyTotals.tithes / 12,
    offerings: yearlyTotals.offerings / 12,
    donations: yearlyTotals.donations / 12,
    total: yearlyTotals.total / 12,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Monthly Summary</h1>
            <p className="text-muted-foreground">Financial overview and reporting</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button onClick={generatePDF} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Income</p>
                <p className="text-2xl font-bold text-primary">
                  ${yearlyTotals.total.toLocaleString()}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tithes</p>
                <p className="text-2xl font-bold text-primary">
                  ${yearlyTotals.tithes.toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Offerings</p>
                <p className="text-2xl font-bold text-primary">
                  ${yearlyTotals.offerings.toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Donations</p>
                <p className="text-2xl font-bold text-primary">
                  ${yearlyTotals.donations.toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Financial Summary - {selectedYear}</CardTitle>
        </CardHeader>
        <CardContent>
          <div id="summary-report">
            <div className="mb-6 text-center">
              <h2 className="text-xl font-bold">Church Financial Summary</h2>
              <p className="text-muted-foreground">Year: {selectedYear}</p>
              <p className="text-sm text-muted-foreground">
                Generated on {new Date().toLocaleDateString()}
              </p>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Tithes</TableHead>
                    <TableHead className="text-right">Offerings</TableHead>
                    <TableHead className="text-right">Donations</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summaryData.map((month) => (
                    <TableRow key={month.month}>
                      <TableCell className="font-medium">{month.monthName}</TableCell>
                      <TableCell className="text-right">
                        ${month.tithes.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        ${month.offerings.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        ${month.donations.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        ${month.total.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t-2 font-bold">
                    <TableCell className="font-bold">YEARLY TOTALS</TableCell>
                    <TableCell className="text-right font-bold text-primary">
                      ${yearlyTotals.tithes.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-bold text-primary">
                      ${yearlyTotals.offerings.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-bold text-primary">
                      ${yearlyTotals.donations.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-bold text-primary text-lg">
                      ${yearlyTotals.total.toLocaleString()}
                    </TableCell>
                  </TableRow>
                  <TableRow className="border-t font-medium text-muted-foreground">
                    <TableCell>MONTHLY AVERAGES</TableCell>
                    <TableCell className="text-right">
                      ${Math.round(averageMonthly.tithes).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      ${Math.round(averageMonthly.offerings).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      ${Math.round(averageMonthly.donations).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      ${Math.round(averageMonthly.total).toLocaleString()}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-muted p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Income Breakdown</h4>
                <div className="space-y-1 text-sm">
                  <div>Tithes: {((yearlyTotals.tithes / yearlyTotals.total) * 100).toFixed(1)}%</div>
                  <div>Offerings: {((yearlyTotals.offerings / yearlyTotals.total) * 100).toFixed(1)}%</div>
                  <div>Donations: {((yearlyTotals.donations / yearlyTotals.total) * 100).toFixed(1)}%</div>
                </div>
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Growth Indicators</h4>
                <div className="space-y-1 text-sm">
                  <div>Active Months: {summaryData.filter(m => m.total > 0).length}</div>
                  <div>Peak Month: {summaryData.reduce((peak, month) => 
                    month.total > peak.total ? month : peak, summaryData[0])?.monthName || 'N/A'}</div>
                  <div>Consistency Score: {
                    yearlyTotals.total > 0 ? 
                    Math.round((summaryData.filter(m => m.total > 0).length / 12) * 100) + '%' : 
                    'N/A'
                  }</div>
                </div>
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Report Summary</h4>
                <div className="space-y-1 text-sm">
                  <div>Report Period: {selectedYear}</div>
                  <div>Generated: {new Date().toLocaleDateString()}</div>
                  <div>Total Records: {summaryData.reduce((sum, m) => 
                    sum + (m.total > 0 ? 1 : 0), 0)} months</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}