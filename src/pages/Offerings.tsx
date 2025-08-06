import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  getOfferings, 
  addOffering, 
  updateOffering, 
  deleteOffering, 
  Offering 
} from '@/lib/storage';
import { Heart, Plus, Edit, Trash2, Calendar } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function Offerings() {
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [editingOffering, setEditingOffering] = useState<Offering | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    amount: '',
    service: '',
    description: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    async function fetchOfferings() {
      const data = await getOfferings();
      setOfferings(data);
    }
    fetchOfferings();
  }, []);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.date || !formData.amount || !formData.service) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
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
  
    if (editingOffering) {
      await updateOffering(editingOffering.id, {
        date: formData.date,
        amount: numericAmount,
        service: formData.service,
        description: formData.description || undefined,
      });
      toast({
        title: 'Success',
        description: 'Offering updated successfully',
      });
    } else {
      await addOffering({
        date: formData.date,
        amount: numericAmount,
        service: formData.service,
        description: formData.description || undefined,
      });
      toast({
        title: 'Success',
        description: 'Offering added successfully',
      });
    }
  
    const updatedOfferings = await getOfferings();
    setOfferings(updatedOfferings);
  
    resetForm();
    setIsDialogOpen(false);
  };
  

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      amount: '',
      service: '',
      description: '',
    });
    setEditingOffering(null);
  };

  const handleEdit = (offering: Offering) => {
    setEditingOffering(offering);
    setFormData({
      date: offering.date,
      amount: offering.amount.toString(),
      service: offering.service,
      description: offering.description || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this offering?')) {
      await deleteOffering(id);
      const updatedOfferings = await getOfferings();
      setOfferings(updatedOfferings);
      toast({
        title: 'Success',
        description: 'Offering deleted successfully',
      });
    }
  };

  const totalOfferings = offerings.reduce((sum, offering) => sum + offering.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Heart className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Offerings Management</h1>
            <p className="text-muted-foreground">Track weekly offerings and special collections</p>
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Offering
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingOffering ? 'Edit Offering' : 'Add New Offering'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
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
                <Label htmlFor="service">Service</Label>
                <Input
                  id="service"
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                  placeholder="e.g., Sunday Morning Service"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Additional notes..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingOffering ? 'Update' : 'Add'} Offering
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
            <Calendar className="w-4 h-4" />
            Offerings Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Total Offerings</p>
              <p className="text-2xl font-bold text-primary">
                R{totalOfferings.toLocaleString()}
              </p>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Number of Records</p>
              <p className="text-2xl font-bold text-primary">
                {offerings.length}
              </p>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Average Offering</p>
              <p className="text-2xl font-bold text-primary">
                R{offerings.length > 0 ? (totalOfferings / offerings.length).toLocaleString() : '0'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Offerings Table */}
      <Card>
        <CardHeader>
          <CardTitle>Offering Records</CardTitle>
        </CardHeader>
        <CardContent>
          {offerings.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No offerings recorded yet</p>
              <p className="text-sm text-muted-foreground">Click "Add Offering" to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {offerings
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((offering) => (
                      <TableRow key={offering.id}>
                        <TableCell>
                          {new Date(offering.date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{offering.service}</TableCell>
                        <TableCell className="text-right font-medium">
                          R{offering.amount.toLocaleString()}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {offering.description || '-'}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex gap-2 justify-center">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(offering)}
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(offering.id)}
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