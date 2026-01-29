"use client";

import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Shield, Calendar } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Meu Perfil</h1>
        <p className="text-muted-foreground">
          Visualize suas informacoes de conta
        </p>
      </div>

      {/* Profile Card */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Avatar Card */}
        <Card className="md:col-span-1">
          <CardContent className="flex flex-col items-center p-6">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <span className="text-3xl font-bold">{initials}</span>
            </div>
            <h2 className="mt-4 text-xl font-semibold text-foreground">
              {user?.name || "Usuario"}
            </h2>
            <Badge
              variant={user?.role === "ADMIN" ? "default" : "secondary"}
              className="mt-2"
            >
              {user?.role === "ADMIN" ? "Administrador" : "Usuario"}
            </Badge>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Informacoes da Conta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Nome Completo</p>
                <p className="font-medium text-foreground">
                  {user?.name || "Nao informado"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium text-foreground">
                  {user?.email || "Nao informado"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Nivel de Acesso</p>
                <p className="font-medium text-foreground">
                  {user?.role === "ADMIN"
                    ? "Administrador - Acesso total ao sistema"
                    : "Usuario - Acesso aos proprios dados"}
                </p>
              </div>
            </div>

            {user?.createdAt && (
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Membro desde</p>
                  <p className="font-medium text-foreground">
                    {new Date(user.createdAt).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Access Info */}
      <Card>
        <CardHeader>
          <CardTitle>Permissoes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="font-medium text-foreground">Clientes</h3>
              <p className="text-sm text-muted-foreground">
                {user?.role === "ADMIN"
                  ? "Visualizar, criar, editar e excluir todos"
                  : "Gerenciar apenas seus clientes"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="font-medium text-foreground">Leads</h3>
              <p className="text-sm text-muted-foreground">
                {user?.role === "ADMIN"
                  ? "Acesso completo a todos os leads"
                  : "Gerenciar apenas seus leads"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="font-medium text-foreground">Notas</h3>
              <p className="text-sm text-muted-foreground">
                {user?.role === "ADMIN"
                  ? "Visualizar todas as notas do sistema"
                  : "Gerenciar apenas suas notas"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="font-medium text-foreground">Relatorios</h3>
              <p className="text-sm text-muted-foreground">
                {user?.role === "ADMIN"
                  ? "Acesso a relatorios gerais"
                  : "Relatorios dos proprios dados"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
