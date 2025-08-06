import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  getMembers, 
  addMember, 
  updateMember, 
  deleteMember, 
  Member 
} from '@/lib/storage';
import { Users, Plus, Edit, Trash2, Mail, Phone, Calendar, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function Members() {
  const [members, setMembers] = useState<Member[]>([]);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dateJoined: new Date().toISOString().split('T')[0],
  });
  const { toast } = useToast();
  const navigate = useNavigate();
  useEffect(() => {
    async function fetchMembers() {
      const data = await getMembers();
      setMembers(data);
    }
    fetchMembers();
  }, []);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!formData.name.trim() || !formData.email.trim()) {
      toast({
        title: 'Error',
        description: 'Please fill in name and email',
        variant: 'destructive',
      });
      return;
    }
  
    // Check for email uniqueness (except when editing the same member)
    const existingMember = members.find(m =>
      m.email.toLowerCase() === formData.email.toLowerCase() &&
      m.id !== editingMember?.id
    );
  
    if (existingMember) {
      toast({
        title: 'Error',
        description: 'A member with this email already exists',
        variant: 'destructive',
      });
      return;
    }
  
    if (editingMember) {
      await updateMember(editingMember.id, formData);
      toast({
        title: 'Success',
        description: 'Member updated successfully',
      });
    } else {
      await addMember(formData);
      toast({
        title: 'Success',
        description: 'Member added successfully',
      });
    }
  
    const updatedMembers = await getMembers();
    setMembers(updatedMembers);
  
    resetForm();
    setIsDialogOpen(false);
  };
  
  useEffect(() => {
    async function fetchMembers() {
      const data = await getMembers();
      setMembers(data);
    }
    fetchMembers();
  }, []);
  
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this member? This action cannot be undone.')) {
      await deleteMember(id);
      const updatedMembers = await getMembers();
      setMembers(updatedMembers);
      toast({
        title: 'Success',
        description: 'Member deleted successfully',
      });
    }
  };
  

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      dateJoined: new Date().toISOString().split('T')[0],
    });
    setEditingMember(null);
  };

  const handleEdit = (member: Member) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone,
      dateJoined: member.dateJoined,
    });
    setIsDialogOpen(true);
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Members Management</h1>
            <p className="text-muted-foreground">Manage church member profiles and information</p>
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingMember ? 'Edit Member' : 'Add New Member'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateJoined">Date Joined</Label>
                <Input
                  id="dateJoined"
                  type="date"
                  value={formData.dateJoined}
                  onChange={(e) => setFormData({ ...formData, dateJoined: e.target.value })}
                  required
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingMember ? 'Update' : 'Add'} Member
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

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Membership Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Total Members</p>
              <p className="text-3xl font-bold text-primary">{members.length}</p>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">New This Year</p>
              <p className="text-3xl font-bold text-primary">
                {members.filter(m => 
                  new Date(m.dateJoined).getFullYear() === new Date().getFullYear()
                ).length}
              </p>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Avg. Membership</p>
              <p className="text-3xl font-bold text-primary">
                {members.length > 0 ? 
                  Math.round(members.reduce((sum, m) => 
                    sum + (new Date().getFullYear() - new Date(m.dateJoined).getFullYear()), 0
                  ) / members.length) : 0} yrs
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Members Table */}
      <Card>
        <CardHeader>
          <CardTitle>Member Directory</CardTitle>
        </CardHeader>
        <CardContent>
          {members.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No members registered yet</p>
              <p className="text-sm text-muted-foreground">Click "Add Member" to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact Information</TableHead>
                    <TableHead>Date Joined</TableHead>
                    <TableHead>Years</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((member) => {
                      const yearsAsMember = new Date().getFullYear() - new Date(member.dateJoined).getFullYear();
                      return (
                        <TableRow key={member.id}>
                          <TableCell>
                            <div className="font-medium">
                              <button
                                onClick={() => navigate('/tithes', { state: { viewingMemberId: member.id } })}
                                className="hover:text-primary transition-colors cursor-pointer text-left underline"
                              >
                                {member.name}
                              </button>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm">
                                <Mail className="w-3 h-3 text-muted-foreground" />
                                <span>{member.email}</span>
                              </div>
                              {member.phone && (
                                <div className="flex items-center gap-2 text-sm">
                                  <Phone className="w-3 h-3 text-muted-foreground" />
                                  <span>{member.phone}</span>
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3 h-3 text-muted-foreground" />
                              {new Date(member.dateJoined).toLocaleDateString()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm font-medium">
                              {yearsAsMember} {yearsAsMember === 1 ? 'year' : 'years'}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex gap-2 justify-center">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEdit(member)}
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDelete(member.id)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}