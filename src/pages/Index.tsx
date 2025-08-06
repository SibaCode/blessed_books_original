import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Hand, Heart, Gift, Users, FileText, TrendingUp, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getMembers, getTithes, getOfferings, getDonations } from '@/lib/storage';

const Index = () => {
  const [stats, setStats] = useState({
    totalMembers: 0,
    totalTithes: 0,
    totalOfferings: 0,
    totalDonations: 0,
    thisMonthTotal: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      const members = await getMembers();
      const tithes = await getTithes();
      const offerings = await getOfferings();
      const donations = await getDonations();
  
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
  
      const totalTithes = tithes.reduce((sum, t) => sum + t.amount, 0);
      const totalOfferings = offerings.reduce((sum, o) => sum + o.amount, 0);
      const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);
  
      const thisMonthTithes = tithes
        .filter(t => t.month === currentMonth && t.year === currentYear)
        .reduce((sum, t) => sum + t.amount, 0);
  
      const thisMonthOfferings = offerings
        .filter(o => {
          const date = new Date(o.date);
          return date.getMonth() + 1 === currentMonth && date.getFullYear() === currentYear;
        })
        .reduce((sum, o) => sum + o.amount, 0);
  
      const thisMonthDonations = donations
        .filter(d => {
          const date = new Date(d.date);
          return date.getMonth() + 1 === currentMonth && date.getFullYear() === currentYear;
        })
        .reduce((sum, d) => sum + d.amount, 0);
  
      setStats({
        totalMembers: members.length,
        totalTithes,
        totalOfferings,
        totalDonations,
        thisMonthTotal: thisMonthTithes + thisMonthOfferings + thisMonthDonations,
      });
    };
  
    fetchStats();
  }, []);
  

  const quickActions = [
    { title: 'Manage Tithes', description: 'Record and track member tithes', icon: Hand, link: '/tithes', color: 'bg-blue-500' },
    { title: 'Manage Offerings', description: 'Track weekly offerings', icon: Heart, link: '/offerings', color: 'bg-green-500' },
    { title: 'Manage Donations', description: 'Record special donations', icon: Gift, link: '/donations', color: 'bg-purple-500' },
    { title: 'Manage Members', description: 'Member directory', icon: Users, link: '/members', color: 'bg-orange-500' },
    { title: 'View Summary', description: 'Monthly financial reports', icon: FileText, link: '/summary', color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
          <Hand className="w-6 h-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">St Andreas Finance Dashboard</h1>
          <p className="text-muted-foreground">Welcome to your comprehensive finance management system</p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold text-primary">{stats.totalMembers}</p>
              </div>
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tithes</p>
                <p className="text-2xl font-bold text-primary">${stats.totalTithes.toLocaleString()}</p>
              </div>
              <Hand className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Offerings</p>
                <p className="text-2xl font-bold text-primary">${stats.totalOfferings.toLocaleString()}</p>
              </div>
              <Heart className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Donations</p>
                <p className="text-2xl font-bold text-primary">${stats.totalDonations.toLocaleString()}</p>
              </div>
              <Gift className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* This Month Summary */}
      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            This Month's Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Income This Month</p>
              <p className="text-3xl font-bold text-primary">${stats.thisMonthTotal.toLocaleString()}</p>
            </div>
            <DollarSign className="w-12 h-12 text-primary/30" />
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action) => (
              <Link key={action.title} to={action.link}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer group">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <action.icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{action.title}</h3>
                        <p className="text-sm text-muted-foreground">{action.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Users className="w-5 h-5 text-primary" />
              <div className="flex-1">
                <p className="font-medium">Add Church Members</p>
                <p className="text-sm text-muted-foreground">Start by adding your church members to the system</p>
              </div>
              <Button asChild size="sm">
                <Link to="/members">Add Members</Link>
              </Button>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Hand className="w-5 h-5 text-primary" />
              <div className="flex-1">
                <p className="font-medium">Record Tithes</p>
                <p className="text-sm text-muted-foreground">Begin tracking member tithe contributions</p>
              </div>
              <Button asChild size="sm">
                <Link to="/tithes">Record Tithes</Link>
              </Button>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <FileText className="w-5 h-5 text-primary" />
              <div className="flex-1">
                <p className="font-medium">Generate Reports</p>
                <p className="text-sm text-muted-foreground">View detailed financial summaries and download PDFs</p>
              </div>
              <Button asChild size="sm">
                <Link to="/summary">View Reports</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Index;
