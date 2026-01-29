"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/services/api";
import type { Note, Client, Lead } from "@/types";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Loader2 } from "lucide-react";
import { NoteDialog } from "@/components/notes/note-dialog";
import { NoteCard } from "@/components/notes/note-card";

export default function NotesPage() {
  const { toast } = useToast();
  const [notes, setNotes] = useState<Note[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [notesData, clientsData, leadsData] = await Promise.all([
        api.getNotes(),
        api.getClients(),
        api.getLeads(),
      ]);
      setNotes(notesData);
      setClients(clientsData);
      setLeads(leadsData);
    } catch {
      toast({
        title: "Erro ao carregar dados",
        description: "Nao foi possivel carregar as notas.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = (note: Note) => {
    setSelectedNote(note);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedNote) return;

    setIsDeleting(true);
    try {
      await api.deleteNote(selectedNote.id);
      toast({
        title: "Nota excluida",
        description: "A nota foi excluida com sucesso.",
      });
      fetchData();
    } catch {
      toast({
        title: "Erro ao excluir",
        description: "Nao foi possivel excluir a nota.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setSelectedNote(null);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const handleSuccess = () => {
    handleDialogClose();
    fetchData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notas</h1>
          <p className="text-muted-foreground">
            Historico de anotacoes e observacoes
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Nota
        </Button>
      </div>

      {/* Notes Timeline */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : notes.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card">
          <p className="text-muted-foreground">Nenhuma nota cadastrada ainda</p>
          <Button
            variant="outline"
            className="mt-4 bg-transparent"
            onClick={() => setDialogOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Criar primeira nota
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              clients={clients}
              leads={leads}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Note Dialog */}
      <NoteDialog
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        clients={clients}
        leads={leads}
        onSuccess={handleSuccess}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir nota?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta nota? Esta acao nao pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Excluindo...
                </>
              ) : (
                "Excluir"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
