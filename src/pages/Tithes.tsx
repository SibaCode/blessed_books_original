import { useState, useEffect } from 'react';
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
import { Hand, Plus, Save } from 'lucide-react';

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
  const { toast } = useToast();

  useEffect(() => {
    setMembers(getMembers());
    setTithes(getTithes());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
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

    upsertTithe(selectedMember, parseInt(selectedYear), parseInt(selectedMonth), numericAmount);
    setTithes(getTithes());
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

  const updateTitheAmount = (memberId: string, year: number, month: number, newAmount: string) => {
    const numericAmount = parseFloat(newAmount) || 0;
    if (numericAmount >= 0) {
      upsertTithe(memberId, year, month, numericAmount);
      setTithes(getTithes());
    }
  };

  const getMemberYearTotal = (memberId: string, year: number): number => {
    return tithes
      .filter(t => t.memberId === memberId && t.year === year)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const selectedMemberData = members.find(m => m.id === selectedMember);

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
                <Label htmlFor="amount">Amount ($)</Label>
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
                      ${getMemberYearTotal(selectedMemberData.id, parseInt(selectedYear)).toLocaleString()}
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
              <CardTitle className="text-lg">{member.name} - {selectedYear}</CardTitle>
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
                          ${getMemberYearTotal(member.id, parseInt(selectedYear)).toLocaleString()}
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