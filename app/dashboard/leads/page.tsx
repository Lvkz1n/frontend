"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/services/api";
import type { Lead, Client, LeadStatus } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Loader2 } from "lucide-react";
import { LeadDialog } from "@/components/leads/lead-dialog";
import { LeadCard } from "@/components/leads/lead-card";
import { cn } from "@/lib/utils";

const statusConfig: Record<
  LeadStatus,
  { label: string; color: string; bgColor: string }
> = {
  NEW: {
    label: "Novo",
    color: "text-chart-1",
    bgColor: "bg-chart-1/10 border-chart-1/30",
  },
  CONTACTED: {
    label: "Contatado",
    color: "text-chart-2",
    bgColor: "bg-chart-2/10 border-chart-2/30",
  },
  NEGOTIATION: {
    label: "Negociacao",
    color: "text-chart-3",
    bgColor: "bg-chart-3/10 border-chart-3/30",
  },
  WON: {
    label: "Ganho",
    color: "text-success",
    bgColor: "bg-success/10 border-success/30",
  },
  LOST: {
    label: "Perdido",
    color: "text-destructive",
    bgColor: "bg-destructive/10 border-destructive/30",
  },
};

export default function LeadsPage() {
  const { toast } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [leadsData, clientsData] = await Promise.all([
        api.getLeads(filterStatus !== "all" ? filterStatus : undefined),
        api.getClients(),
      ]);
      setLeads(leadsData);
      setClients(clientsData);
    } catch {
      toast({
        title: "Erro ao carregar dados",
        description: "Nao foi possivel carregar os leads.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [filterStatus, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleEdit = (lead: Lead) => {
    setSelectedLead(lead);
    setDialogOpen(true);
  };

  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    try {
      await api.updateLead(leadId, { status: newStatus });
      toast({
        title: "Status atualizado",
        description: "O status do lead foi atualizado.",
      });
      fetchData();
    } catch {
      toast({
        title: "Erro ao atualizar",
        description: "Nao foi possivel atualizar o status.",
        variant: "destructive",
      });
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedLead(null);
  };

  const handleSuccess = () => {
    handleDialogClose();
    fetchData();
  };

  // Group leads by status for pipeline view
  const leadsByStatus = leads.reduce(
    (acc, lead) => {
      if (!acc[lead.status]) acc[lead.status] = [];
      acc[lead.status].push(lead);
      return acc;
    },
    {} as Record<LeadStatus, Lead[]>
  );

  const statuses: LeadStatus[] = [
    "NEW",
    "CONTACTED",
    "NEGOTIATION",
    "WON",
    "LOST",
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Leads</h1>
          <p className="text-muted-foreground">
            Gerencie seu pipeline de vendas
          </p>
        </div>
        <div className="flex gap-3">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filtrar status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {statuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {statusConfig[status].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Lead
          </Button>
        </div>
      </div>

      {/* Pipeline View */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          {statuses.map((status) => {
            const config = statusConfig[status];
            const statusLeads = leadsByStatus[status] || [];

            return (
              <div
                key={status}
                className={cn(
                  "rounded-lg border p-4",
                  config.bgColor
                )}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className={cn("font-semibold", config.color)}>
                    {config.label}
                  </h3>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-background text-xs font-medium">
                    {statusLeads.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {statusLeads.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                      Nenhum lead
                    </p>
                  ) : (
                    statusLeads.map((lead) => (
                      <LeadCard
                        key={lead.id}
                        lead={lead}
                        clients={clients}
                        onEdit={handleEdit}
                        onStatusChange={handleStatusChange}
                        statuses={statuses}
                        statusConfig={statusConfig}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lead Dialog */}
      <LeadDialog
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        lead={selectedLead}
        clients={clients}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
