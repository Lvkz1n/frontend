"use client";

import type { Note, Client, Lead } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, User, Target } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface NoteCardProps {
  note: Note;
  clients: Client[];
  leads: Lead[];
  onDelete: (note: Note) => void;
}

export function NoteCard({ note, clients, leads, onDelete }: NoteCardProps) {
  const client = note.clientId
    ? clients.find((c) => c.id === note.clientId)
    : null;
  const lead = note.leadId ? leads.find((l) => l.id === note.leadId) : null;

  return (
    <Card className="bg-card">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {/* Associations */}
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
              {client && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-primary">
                  <User className="h-3 w-3" />
                  {client.name}
                </span>
              )}
              {lead && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-1 text-accent-foreground">
                  <Target className="h-3 w-3" />
                  {lead.title}
                </span>
              )}
            </div>

            {/* Content */}
            <p className="whitespace-pre-wrap text-foreground">{note.content}</p>

            {/* Date */}
            <p className="mt-3 text-xs text-muted-foreground">
              {format(new Date(note.createdAt), "dd 'de' MMMM 'de' yyyy 'as' HH:mm", {
                locale: ptBR,
              })}
              {note.user?.name ? ` • ${note.user.name}` : ""}
            </p>
          </div>

          {/* Actions */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(note)}
            className="shrink-0"
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
