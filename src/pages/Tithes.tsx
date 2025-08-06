import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getMembers, getTithes, upsertTithe, Member, Tithe } from '@/lib/storage';
import { Hand, Plus, Save, Download, ArrowLeft, User } from 'lucide-react';
import html2pdf from 'html2pdf.js';

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const currentYear = new Date().getFullYear();
const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

export default function Tithes() {
  const [members, setMembers] = useState<Member[]>([]);
  const [tithes, setTithes] = useState<Tithe[]>([]);
  const [selectedMember, setSelectedMember] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>(currentYear.toString());
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [viewingMember, setViewingMember] = useState<Member | null>(null);
  const { toast } = useToast();
  const location = useLocation();

  useEffect(() => {
    const fetchData = async () => {
      const members = await getMembers();
      setMembers(members);
  
      const tithes = await getTithes();
      setTithes(tithes);
  
      if (location.state?.viewingMemberId) {
        const member = members.find(m => m.id === location.state.viewingMemberId);
        if (member) {
          setViewingMember(member);
        }
      }
    };
  
    fetchData();
  }, [location.state]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedMember || !selectedYear || !selectedMonth || !amount) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }
  
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast({
        title: 'Error',
        description: 'Please enter a valid amount',
        variant: 'destructive',
      });
      return;
    }
  
    await upsertTithe(selectedMember, parseInt(selectedYear), parseInt(selectedMonth), numericAmount);
    const tithes = await getTithes();
    setTithes(tithes);
    setAmount('');
    setSelectedMonth('');
    
    toast({
      title: 'Success',
      description: 'Tithe record saved successfully',
    });
  };

  const getTitheAmount = (memberId: string, year: number, month: number): number => {
    const tithe = tithes.find(t => 
      t.memberId === memberId && t.year === year && t.month === month
    );
    return tithe ? tithe.amount : 0;
  };

  const updateTitheAmount = async (memberId: string, year: number, month: number, newAmount: string) => {
    const numericAmount = parseFloat(newAmount) || 0;
    if (numericAmount >= 0) {
      await upsertTithe(memberId, year, month, numericAmount);
      const tithes = await getTithes();
      setTithes(tithes);
    }
  };
  const getMemberYearTotal = (memberId: string, year: number): number => {
    return tithes
      .filter(t => t.memberId === memberId && t.year === year)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const getMemberAllTimeTotal = (memberId: string): number => {
    return tithes
      .filter(t => t.memberId === memberId)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const getMemberYears = (memberId: string): number[] => {
    const memberTithes = tithes.filter(t => t.memberId === memberId);
    const uniqueYears = Array.from(new Set(memberTithes.map(t => t.year)));
    return uniqueYears.sort((a, b) => b - a);
  };

  const downloadMemberReport = (member: Member) => {
    const memberYears = getMemberYears(member.id);
    const reportContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px;">
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #8B5CF6; padding-bottom: 20px;">
          <h1 style="color: #8B5CF6; margin: 0;">St Andreas Finance Dashboard</h1>
          <h2 style="color: #333; margin: 10px 0;">Tithe Report</h2>
          <p style="color: #666; margin: 5px 0;">Generated on ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div style="margin-bottom: 30px; padding: 15px; background-color: #f8f9fa; border-radius: 8px;">
          <h3 style="color: #333; margin: 0 0 10px 0;">Member Information</h3>
          <p style="margin: 5px 0;"><strong>Name:</strong> ${member.name}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${member.email}</p>
          <p style="margin: 5px 0;"><strong>Phone:</strong> ${member.phone}</p>
          <p style="margin: 5px 0;"><strong>Member Since:</strong> ${new Date(member.dateJoined).toLocaleDateString()}</p>
          <p style="margin: 5px 0;"><strong>Total Contributions:</strong> R${getMemberAllTimeTotal(member.id).toLocaleString()}</p>
        </div>

        ${memberYears.map(year => `
          <div style="margin-bottom: 30px;">
            <h3 style="color: #8B5CF6; margin-bottom: 15px;">${year} Contributions</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
              <thead>
                <tr style="background-color: #8B5CF6; color: white;">
                  ${months.map(month => `<th style="padding: 8px; text-align: left; border: 1px solid #ddd;">${month.substring(0, 3)}</th>`).join('')}
                  <th style="padding: 8px; text-align: left; border: 1px solid #ddd;">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  ${months.map((_, monthIndex) => {
                    const amount = getTitheAmount(member.id, year, monthIndex + 1);
                    return `<td style="padding: 8px; border: 1px solid #ddd;">R${amount > 0 ? amount.toLocaleString() : '0'}</td>`;
                  }).join('')}
                  <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; background-color: #f8f9fa;">R${getMemberYearTotal(member.id, year).toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        `).join('')}
      </div>
    `;

    const opt = {
      margin: 0.5,
      filename: `${member.name.replace(/\s+/g, '_')}_Tithe_Report.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(reportContent).save();
  };

  const selectedMemberData = members.find(m => m.id === selectedMember);

  if (viewingMember) {
    const memberYears = getMemberYears(viewingMember.id);
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewingMember(null)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Overview
          </Button>
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <User className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{viewingMember.name}</h1>
            <p className="text-muted-foreground">Tithing History & Management</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Member Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{viewingMember.email}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-medium">{viewingMember.phone}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="font-medium">{new Date(viewingMember.dateJoined).toLocaleDateString()}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Contributions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                R{getMemberAllTimeTotal(viewingMember.id).toLocaleString()}
              </div>
              <p className="text-sm text-muted-foreground mt-2">All time total</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => downloadMemberReport(viewingMember)}
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {memberYears.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No tithe records found for this member.</p>
              </CardContent>
            </Card>
          ) : (
            memberYears.map((year) => (
              <Card key={year}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{year} Contributions</span>
                    <span className="text-lg text-primary">
                      Total: ${getMemberYearTotal(viewingMember.id, year).toLocaleString()}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          {months.map((month) => (
                            <th key={month} className="text-left p-2 text-sm font-medium">
                              {month.substring(0, 3)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          {months.map((_, monthIndex) => {
                            const monthNumber = monthIndex + 1;
                            const amount = getTitheAmount(viewingMember.id, year, monthNumber);
                            return (
                              <td key={monthIndex} className="p-2">
                                <Input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={amount || ''}
                                  onChange={(e) => updateTitheAmount(
                                    viewingMember.id, 
                                    year, 
                                    monthNumber, 
                                    e.target.value
                                  )}
                                  className="w-20 h-8 text-sm"
                                  placeholder="0"
                                />
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
          <Hand className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tithes Management</h1>
          <p className="text-muted-foreground">Manage and track member tithe contributions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Tithe Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Record Tithe
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="member">Member</Label>
                <Select value={selectedMember} onValueChange={setSelectedMember}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a member" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger>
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
                </div>

                <div className="space-y-2">
                  <Label htmlFor="month">Month</Label>
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select month" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((month, index) => (
                        <SelectItem key={month} value={(index + 1).toString()}>
                          {month}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount (R)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <Button type="submit" className="w-full">
                <Save className="w-4 h-4 mr-2" />
                Save Tithe
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Member Summary */}
        {selectedMemberData && (
          <Card>
            <CardHeader>
              <CardTitle>Member Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{selectedMemberData.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedMemberData.email}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">This Year Total</p>
                    <p className="text-xl font-bold text-primary">
                      R{getMemberYearTotal(selectedMemberData.id, parseInt(selectedYear)).toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">Member Since</p>
                    <p className="text-lg font-semibold">
                      {new Date(selectedMemberData.dateJoined).getFullYear()}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Tithe Tables by Member */}
      <div className="space-y-6">
        {members.map((member) => (
          <Card key={member.id}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                <button
                  onClick={() => setViewingMember(member)}
                  className="hover:text-primary transition-colors cursor-pointer text-left"
                >
                  {member.name} - {selectedYear}
                </button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewingMember(member)}
                >
                  <User className="w-4 h-4 mr-2" />
                  View Details
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      {months.map((month) => (
                        <th key={month} className="text-left p-2 text-sm font-medium">
                          {month.substring(0, 3)}
                        </th>
                      ))}
                      <th className="text-left p-2 text-sm font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {months.map((_, monthIndex) => {
                        const monthNumber = monthIndex + 1;
                        const amount = getTitheAmount(member.id, parseInt(selectedYear), monthNumber);
                        return (
                          <td key={monthIndex} className="p-2">
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              value={amount || ''}
                              onChange={(e) => updateTitheAmount(
                                member.id, 
                                parseInt(selectedYear), 
                                monthNumber, 
                                e.target.value
                              )}
                              className="w-20 h-8 text-sm"
                              placeholder="0"
                            />
                          </td>
                        );
                      })}
                      <td className="p-2">
                        <div className="font-semibold text-primary">
                          R{getMemberYearTotal(member.id, parseInt(selectedYear)).toLocaleString()}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}