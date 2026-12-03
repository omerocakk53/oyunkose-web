"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCcw, ScrollText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { adminFetch, formatDateTime } from "@/lib/admin-api";
import { AdminNotice, AdminPageHeader } from "./AdminPageHeader";

type AuditLog = {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  meta: string | null;
  createdAt: string;
  actor: { name: string; email: string } | null;
};

export function AdminAudit() {
  const [items, setItems] = useState<AuditLog[]>([]);
  const [limit, setLimit] = useState("100");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch<{ items: AuditLog[] }>(
        `/admin/audit?limit=${encodeURIComponent(limit)}`,
      );
      setItems(data.items);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Denetim kaydı yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Denetim kaydı"
        description="Yönetim panelindeki oluşturma, güncelleme ve silme işlemlerinin izi. Kayıtlar yalnızca okunur."
        actions={
          <>
            <select
              value={limit}
              onChange={(event) => setLimit(event.target.value)}
              className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
              aria-label="Kayıt sayısı"
            >
              <option value="50">Son 50</option>
              <option value="100">Son 100</option>
              <option value="200">Son 200</option>
            </select>
            <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
              <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yenile
            </Button>
          </>
        }
      />

      {error && <AdminNotice tone="error">{error}</AdminNotice>}

      <Card>
        <CardHeader>
          <CardTitle>İşlemler</CardTitle>
          <CardDescription>
            {loading ? "Yükleniyor…" : `${items.length} kayıt`}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Tarih</TableHead>
                <TableHead>Kullanıcı</TableHead>
                <TableHead>İşlem</TableHead>
                <TableHead>Varlık</TableHead>
                <TableHead className="hidden lg:table-cell">Detay</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading &&
                Array.from({ length: 8 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={5}>
                      <div className="h-5 rounded-sm bg-secondary/40" />
                    </TableCell>
                  </TableRow>
                ))}

              {!loading && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-14 text-center">
                    <ScrollText
                      className="mx-auto h-5 w-5 text-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <p className="mt-2 text-sm text-muted-foreground">
                      Henüz denetim kaydı yok.
                    </p>
                  </TableCell>
                </TableRow>
              )}

              {!loading &&
                items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="pl-5 font-mono text-xs text-muted-foreground">
                      {formatDateTime(item.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm text-foreground">
                          {item.actor?.name ?? "Sistem"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {item.actor?.email ?? "—"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[9px]">
                        {item.action}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-foreground">{item.entity}</span>
                      {item.entityId && (
                        <span className="ml-2 font-mono text-[10px] text-muted-foreground">
                          {item.entityId.slice(0, 10)}…
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="hidden max-w-72 lg:table-cell">
                      <span className="line-clamp-1 font-mono text-[10px] text-muted-foreground">
                        {item.meta ?? "—"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
