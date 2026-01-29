"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { api } from "@/services/api";
import type { Client, Lead, Note, LeadStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, FileText, TrendingUp } from "lucide-react";
import { StatsCard } from "@/components/dashboard/stats-card";
import { LeadsChart } from "@/components/dashboard/leads-chart";
import { RecentNotes } from "@/components/dashboard/recent-notes";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalClients: 0,
    totalLeads: 0,
    leadsByStatus: {} as Record<LeadStatus, number>,
  });
  const [recentNotes, setRecentNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clients, leads, notes] = await Promise.all([
          api.getClients().catch(() => [] as Client[]),
          api.getLeads().catch(() => [] as Lead[]),
          api.getNotes().catch(() => [] as Note[]),
        ]);

        const leadsByStatus = leads.reduce(
          (acc, lead) => {
            acc[lead.status] = (acc[lead.status] || 0) + 1;
            return acc;
          },
          {} as Record<LeadStatus, number>
        );

        setStats({
          totalClients: clients.length,
          totalLeads: leads.length,
          leadsByStatus,
        });

        setRecentNotes(notes.slice(0, 5));
      } catch (error) {
        console.log("[v0] Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const wonLeads = stats.leadsByStatus.WON || 0;
  const conversionRate =
    stats.totalLeads > 0
      ? ((wonLeads / stats.totalLeads) * 100).toFixed(1)
      : "0";

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Bem-vindo, {user?.name?.split(" ")[0] || "Usuario"}!
        </h1>
        <p className="text-muted-foreground">
          Aqui esta um resumo das suas atividades no NexoCRM.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total de Clientes"
          value={stats.totalClients}
          icon={Users}
          description="Clientes ativos"
          isLoading={isLoading}
        />
        <StatsCard
          title="Total de Leads"
          value={stats.totalLeads}
          icon={Target}
          description="Leads em andamento"
          isLoading={isLoading}
        />
        <StatsCard
          title="Leads Ganhos"
          value={wonLeads}
          icon={TrendingUp}
          description={`${conversionRate}% de conversao`}
          isLoading={isLoading}
          variant="success"
        />
        <StatsCard
          title="Total de Notas"
          value={recentNotes.length}
          icon={FileText}
          description="Anotacoes recentes"
          isLoading={isLoading}
        />
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Leads por Status</CardTitle>
          </CardHeader>
          <CardContent>
            <LeadsChart data={stats.leadsByStatus} isLoading={isLoading} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notas Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentNotes notes={recentNotes} isLoading={isLoading} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
