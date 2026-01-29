"use client";

import React from "react";

import { useState } from "react";
import { api } from "@/services/api";
import type { Client, Lead, NoteFormData } from "@/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface NoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clients: Client[];
  leads: Lead[];
  onSuccess: () => void;
}

export function NoteDialog({
  open,
  onOpenChange,
  clients,
  leads,
  onSuccess,
}: NoteDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<NoteFormData>({
    content: "",
    clientId: undefined,
    leadId: undefined,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.content.trim()) {
      toast({
        title: "Conteudo obrigatorio",
        description: "Digite o conteudo da nota.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.clientId && !formData.leadId) {
      toast({
        title: "Vinculo obrigatorio",
        description: "Selecione um cliente ou um lead para vincular a nota.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      await api.createNote(formData);
      toast({
        title: "Nota criada",
        description: "A nota foi adicionada com sucesso.",
      });
      setFormData({ content: "", clientId: undefined, leadId: undefined });
      onSuccess();
    } catch {
      toast({
        title: "Erro ao salvar",
        description: "Nao foi possivel salvar a nota. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ content: "", clientId: undefined, leadId: undefined });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova Nota</DialogTitle>
          <DialogDescription>
            Adicione uma nova anotacao ao sistema
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="content">Conteudo *</Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              placeholder="Digite sua anotacao..."
              rows={4}
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="client">Vincular a Cliente (opcional)</Label>
            <Select
              value={formData.clientId || "none"}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  clientId: value === "none" ? undefined : value,
                })
              }
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um cliente" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhum</SelectItem>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lead">Vincular a Lead (opcional)</Label>
            <Select
              value={formData.leadId || "none"}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  leadId: value === "none" ? undefined : value,
                })
              }
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um lead" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhum</SelectItem>
                {leads.map((lead) => (
                  <SelectItem key={lead.id} value={lead.id}>
                    {lead.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Criar"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
