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
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().getMonth().toString()); // 0-based
  const [summaryData, setSummaryData] = useState<MonthlySummaryData[]>([]);

  useEffect(() => {
    calculateSummary();
  }, [selectedYear, selectedMonth]);

  const calculateSummary = async () => {
    const year = parseInt(selectedYear);
    const month = parseInt(selectedMonth) + 1;

    const tithes = await getTithes();
    const offerings = await getOfferings();
    const donations = await getDonations();

    const filteredTithes = tithes.filter(t => t.year === year && t.month === month);
    const filteredOfferings = offerings.filter(o => {
      const d = new Date(o.date);
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });
    const filteredDonations = donations.filter(d => {
      const dDate = new Date(d.date);
      return dDate.getFullYear() === year && dDate.getMonth() + 1 === month;
    });

    const totalTithes = filteredTithes.reduce((sum, t) => sum + t.amount, 0);
    const totalOfferings = filteredOfferings.reduce((sum, o) => sum + o.amount, 0);
    const totalDonations = filteredDonations.reduce((sum, d) => sum + d.amount, 0);
    const total = totalTithes + totalOfferings + totalDonations;

    setSummaryData([
      {
        month,
        monthName: months[month - 1],
        tithes: totalTithes,
        offerings: totalOfferings,
        donations: totalDonations,
        total,
      },
    ]);
  };

  const generatePDF = () => {
    const element = document.getElementById('summary-report');
    const opt = {
      margin: 1,
      filename: `church-financial-summary-${selectedYear}-${months[parseInt(selectedMonth)]}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
  };

  const data = summaryData[0] || {
    tithes: 0,
    offerings: 0,
    donations: 0,
    total: 0,
    monthName: '',
    month: 0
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
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent>
              {months.map((month, index) => (
                <SelectItem key={index} value={index.toString()}>
                  {month}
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
                <p className="text-2xl font-bold text-primary">R{data.total.toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-primary">R{data.tithes.toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-primary">R{data.offerings.toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-primary">R{data.donations.toLocaleString()}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Financial Summary - {data.monthName} {selectedYear}</CardTitle>
        </CardHeader>
        <CardContent>
          <div id="summary-report">
            <div className="mb-6 text-center">
              <h2 className="text-xl font-bold">Church Financial Summary</h2>
              <p className="text-muted-foreground">Month: {data.monthName} {selectedYear}</p>
              <p className="text-sm text-muted-foreground">Generated on {new Date().toLocaleDateString()}</p>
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
                  <TableRow key={data.month}>
                    <TableCell className="font-medium">{data.monthName}</TableCell>
                    <TableCell className="text-right">R{data.tithes.toLocaleString()}</TableCell>
                    <TableCell className="text-right">R{data.offerings.toLocaleString()}</TableCell>
                    <TableCell className="text-right">R{data.donations.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-semibold">R{data.total.toLocaleString()}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-muted p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Income Breakdown</h4>
                <div className="space-y-1 text-sm">
                  <div>Tithes: {data.total > 0 ? ((data.tithes / data.total) * 100).toFixed(1) : 0}%</div>
                  <div>Offerings: {data.total > 0 ? ((data.offerings / data.total) * 100).toFixed(1) : 0}%</div>
                  <div>Donations: {data.total > 0 ? ((data.donations / data.total) * 100).toFixed(1) : 0}%</div>
                </div>
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Activity Summary</h4>
                <div className="space-y-1 text-sm">
                  <div>Report Period: {data.monthName} {selectedYear}</div>
                  <div>Generated: {new Date().toLocaleDateString()}</div>
                  <div>Total Income: R{data.total.toLocaleString()}</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
