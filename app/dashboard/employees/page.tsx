"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, type EmployeeUser } from "@/services/api";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Trash2 } from "lucide-react";

export default function EmployeesPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  const [employees, setEmployees] = useState<EmployeeUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER" as "ADMIN" | "USER",
  });

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeUser | null>(
    null
  );

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    // garantir que user está preenchido
    refreshUser().catch(() => {});
  }, [refreshUser]);

  useEffect(() => {
    if (user && !isAdmin) {
      router.push("/dashboard");
    }
  }, [user, isAdmin, router]);

  const activeCount = useMemo(
    () => employees.filter((e) => e.isActive).length,
    [employees]
  );

  const isOnline = (emp: EmployeeUser) => {
    if (!emp.lastSeenAt) return false;
    const last = new Date(emp.lastSeenAt).getTime();
    if (Number.isNaN(last)) return false;
    // online se teve atividade nos últimos 2 minutos
    return Date.now() - last <= 2 * 60 * 1000;
  };

  const fetchEmployees = async () => {
    try {
      setIsLoading(true);
      const data = await api.getEmployees();
      setEmployees(data);
    } catch (err: unknown) {
      toast({
        title: "Erro ao carregar funcionarios",
        description: err instanceof Error ? err.message : "Falha ao carregar.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) fetchEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  // auto-refresh para atualizar Online/Offline
  useEffect(() => {
    if (!isAdmin) return;
    const t = setInterval(fetchEmployees, 30_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    try {
      await api.createEmployee(createForm);
      toast({
        title: "Usuario criado",
        description: "O funcionario foi criado com sucesso.",
      });
      setCreateOpen(false);
      setCreateForm({ name: "", email: "", password: "", role: "USER" });
      fetchEmployees();
    } catch (err: unknown) {
      toast({
        title: "Erro ao criar usuario",
        description: err instanceof Error ? err.message : "Falha ao criar.",
        variant: "destructive",
      });
    } finally {
      setCreateLoading(false);
    }
  };

  const handleRoleChange = async (
    emp: EmployeeUser,
    role: "ADMIN" | "USER"
  ) => {
    try {
      await api.updateEmployeeRole(emp.id, role);
      toast({ title: "Role atualizada", description: "Alteracao salva." });
      fetchEmployees();
    } catch (err: unknown) {
      toast({
        title: "Erro ao atualizar role",
        description: err instanceof Error ? err.message : "Falha ao atualizar.",
        variant: "destructive",
      });
    }
  };

  const openDelete = (emp: EmployeeUser) => {
    setSelectedEmployee(emp);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedEmployee) return;
    setDeleteLoading(true);
    try {
      await api.deactivateEmployee(selectedEmployee.id);
      toast({
        title: "Usuario desativado",
        description: "O usuario foi desativado (nao removido).",
      });
      fetchEmployees();
    } catch (err: unknown) {
      toast({
        title: "Erro ao desativar",
        description: err instanceof Error ? err.message : "Falha ao desativar.",
        variant: "destructive",
      });
    } finally {
      setDeleteLoading(false);
      setDeleteOpen(false);
      setSelectedEmployee(null);
    }
  };

  if (!user) return null;

  if (!isAdmin) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Funcionarios</h1>
          <p className="text-muted-foreground">
            Usuarios da sua empresa ({activeCount} ativos)
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo usuario
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Online</TableHead>
              <TableHead className="w-24">Acoes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  Nenhum usuario encontrado
                </TableCell>
              </TableRow>
            ) : (
              employees.map((emp) => (
                <TableRow key={emp.id}>
                  <TableCell className="font-medium">{emp.name}</TableCell>
                  <TableCell>{emp.email}</TableCell>
                  <TableCell>
                    <Select
                      value={emp.role}
                      onValueChange={(v) =>
                        handleRoleChange(emp, v as "ADMIN" | "USER")
                      }
                      disabled={!emp.isActive}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USER">USER</SelectItem>
                        <SelectItem value="ADMIN">ADMIN</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{emp.isActive ? "Ativo" : "Inativo"}</TableCell>
                  <TableCell>
                    {emp.isActive
                      ? isOnline(emp)
                        ? "Online"
                        : "Offline"
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openDelete(emp)}
                      disabled={!emp.isActive}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Novo usuario</DialogTitle>
            <DialogDescription>
              Crie um usuario para sua empresa
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                value={createForm.name}
                onChange={(e) =>
                  setCreateForm({ ...createForm, name: e.target.value })
                }
                required
                disabled={createLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={createForm.email}
                onChange={(e) =>
                  setCreateForm({ ...createForm, email: e.target.value })
                }
                required
                disabled={createLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={createForm.password}
                onChange={(e) =>
                  setCreateForm({ ...createForm, password: e.target.value })
                }
                required
                disabled={createLoading}
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={createForm.role}
                onValueChange={(v) =>
                  setCreateForm({ ...createForm, role: v as "ADMIN" | "USER" })
                }
                disabled={createLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">USER</SelectItem>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                disabled={createLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={createLoading}>
                {createLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  "Criar"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desativar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja desativar{" "}
              <strong>{selectedEmployee?.name}</strong>? O usuario nao sera
              removido do banco.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteLoading}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleteLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Desativando...
                </>
              ) : (
                "Desativar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
