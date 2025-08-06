import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { 
  getDonations, 
  addDonation, 
  updateDonation, 
  deleteDonation, 
  Donation,
  getMembers,
  Member
} from '@/lib/storage';
import { Gift, Plus, Edit, Trash2, DollarSign, X, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function Donations() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [editingDonation, setEditingDonation] = useState<Donation | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    memberName: '',
    purpose: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    isAnonymous: false,
    assistingMembers: [] as string[],
  });
  const [newAssistingMember, setNewAssistingMember] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      const donations = await getDonations();
      setDonations(donations);
  
      const members = await getMembers();
      setMembers(members);
    };
  
    fetchData();
  }, []);
  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!formData.purpose || !formData.amount) {
      toast({
        title: 'Error',
        description: 'Please fill in purpose and amount',
        variant: 'destructive',
      });
      return;
    }
  
    if (!formData.isAnonymous && !formData.memberName.trim()) {
      toast({
        title: 'Error',
        description: 'Please provide member name or mark as anonymous',
        variant: 'destructive',
      });
      return;
    }
  
    const numericAmount = parseFloat(formData.amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast({
        title: 'Error',
        description: 'Please enter a valid amount',
        variant: 'destructive',
      });
      return;
    }
  
    const donationData = {
      memberName: formData.isAnonymous ? '' : formData.memberName,
      purpose: formData.purpose,
      amount: numericAmount,
      date: formData.date,
      isAnonymous: formData.isAnonymous,
      assistingMembers: formData.assistingMembers,
    };
  
    if (editingDonation) {
      await updateDonation(editingDonation.id, donationData);
      toast({
        title: 'Success',
        description: 'Donation updated successfully',
      });
    } else {
      await addDonation(donationData);
      toast({
        title: 'Success',
        description: 'Donation added successfully',
      });
    }
  
    const donations = await getDonations();
    setDonations(donations);
  
    resetForm();
    setIsDialogOpen(false);
  };
  

  const resetForm = () => {
    setFormData({
      memberName: '',
      purpose: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      isAnonymous: false,
      assistingMembers: [],
    });
    setNewAssistingMember('');
    setEditingDonation(null);
  };

  const handleEdit = (donation: Donation) => {
    setEditingDonation(donation);
    setFormData({
      memberName: donation.memberName || '',
      purpose: donation.purpose,
      amount: donation.amount.toString(),
      date: donation.date,
      isAnonymous: donation.isAnonymous,
      assistingMembers: donation.assistingMembers || [],
    });
    setIsDialogOpen(true);
  };

  const addAssistingMember = () => {
    if (newAssistingMember.trim() && !formData.assistingMembers.includes(newAssistingMember.trim())) {
      setFormData({
        ...formData,
        assistingMembers: [...formData.assistingMembers, newAssistingMember.trim()]
      });
      setNewAssistingMember('');
    }
  };

  const removeAssistingMember = (memberToRemove: string) => {
    setFormData({
      ...formData,
      assistingMembers: formData.assistingMembers.filter(member => member !== memberToRemove)
    });
  };
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this donation?')) {
      await deleteDonation(id);          // wait for deletion to complete
      const donations = await getDonations(); // wait for fresh donations
      setDonations(donations);           // set state with actual data
      toast({
        title: 'Success',
        description: 'Donation deleted successfully',
      });
    }
  };
  

  const totalDonations = donations.reduce((sum, donation) => sum + donation.amount, 0);

  // Group donations by purpose
  const donationsByPurpose = donations.reduce((acc, donation) => {
    const purpose = donation.purpose;
    if (!acc[purpose]) {
      acc[purpose] = 0;
    }
    acc[purpose] += donation.amount;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Gift className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Donations Management</h1>
            <p className="text-muted-foreground">Track special donations and contributions</p>
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Donation
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingDonation ? 'Edit Donation' : 'Add New Donation'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="anonymous"
                  checked={formData.isAnonymous}
                  onCheckedChange={(checked) => 
                    setFormData({ ...formData, isAnonymous: checked as boolean })
                  }
                />
                <Label htmlFor="anonymous">Anonymous donation</Label>
              </div>

              {!formData.isAnonymous && (
                <div className="space-y-2">
                  <Label htmlFor="memberName">Member Name</Label>
                  <Input
                    id="memberName"
                    value={formData.memberName}
                    onChange={(e) => setFormData({ ...formData, memberName: e.target.value })}
                    placeholder="Enter member name"
                    required={!formData.isAnonymous}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="purpose">Purpose</Label>
                <Input
                  id="purpose"
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                  placeholder="e.g., Building Fund, Missions, Youth Ministry"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount (R)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="assistingMembers" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Assisting Members
                </Label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      id="assistingMembers"
                      value={newAssistingMember}
                      onChange={(e) => setNewAssistingMember(e.target.value)}
                      placeholder="Enter member name"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAssistingMember())}
                    />
                    <Button type="button" onClick={addAssistingMember} size="sm">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {formData.assistingMembers.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.assistingMembers.map((member, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                          {member}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-auto p-0 hover:bg-transparent"
                            onClick={() => removeAssistingMember(member)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingDonation ? 'Update' : 'Add'} Donation
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Total Donations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              R{totalDonations.toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              From {donations.length} donations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Donations by Purpose</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(donationsByPurpose)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 3)
                .map(([purpose, amount]) => (
                  <div key={purpose} className="flex justify-between">
                    <span className="text-sm truncate flex-1">{purpose}</span>
                    <span className="font-medium">${amount.toLocaleString()}</span>
                  </div>
                ))}
              {Object.keys(donationsByPurpose).length === 0 && (
                <p className="text-sm text-muted-foreground">No donations yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Donations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Donation Records</CardTitle>
        </CardHeader>
        <CardContent>
          {donations.length === 0 ? (
            <div className="text-center py-8">
              <Gift className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No donations recorded yet</p>
              <p className="text-sm text-muted-foreground">Click "Add Donation" to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Donor</TableHead>
                    <TableHead>Purpose</TableHead>
                    <TableHead>Assisting Members</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {donations
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((donation) => (
                      <TableRow key={donation.id}>
                        <TableCell>
                          {new Date(donation.date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {donation.isAnonymous ? (
                            <span className="text-muted-foreground italic">Anonymous</span>
                          ) : (
                            donation.memberName
                          )}
                        </TableCell>
                        <TableCell>{donation.purpose}</TableCell>
                        <TableCell>
                          {donation.assistingMembers && donation.assistingMembers.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {donation.assistingMembers.map((member, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {member}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">None</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          R{donation.amount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex gap-2 justify-center">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(donation)}
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(donation.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}