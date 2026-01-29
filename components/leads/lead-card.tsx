"use client";

import type { Lead, Client, LeadStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface LeadCardProps {
  lead: Lead;
  clients: Client[];
  onEdit: (lead: Lead) => void;
  onStatusChange: (leadId: string, status: LeadStatus) => void;
  statuses: LeadStatus[];
  statusConfig: Record<LeadStatus, { label: string; color: string }>;
}

export function LeadCard({
  lead,
  clients,
  onEdit,
  onStatusChange,
  statuses,
  statusConfig,
}: LeadCardProps) {
  const client = clients.find((c) => c.id === lead.clientId);

  return (
    <Card className="bg-card shadow-sm transition-shadow hover:shadow-md">
      <CardContent className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h4 className="truncate font-medium text-foreground">
              {lead.title}
            </h4>
            {client && (
              <p className="truncate text-sm text-muted-foreground">
                {client.name}
              </p>
            )}
            {lead.user?.name && (
              <p className="truncate text-xs text-muted-foreground">
                {lead.user.name}
              </p>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Acoes</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onEdit(lead)}>
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Mover para</DropdownMenuLabel>
              {statuses
                .filter((s) => s !== lead.status)
                .map((status) => (
                  <DropdownMenuItem
                    key={status}
                    onClick={() => onStatusChange(lead.id, status)}
                  >
                    <ArrowRight className="mr-2 h-4 w-4" />
                    <span className={cn(statusConfig[status].color)}>
                      {statusConfig[status].label}
                    </span>
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {lead.value && (
          <p className="mt-2 text-sm font-medium text-primary">
            R$ {lead.value.toLocaleString("pt-BR")}
          </p>
        )}
        {lead.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {lead.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
