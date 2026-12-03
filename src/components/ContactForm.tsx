"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

export function ContactForm({ email }: { email: string }) {
  const [opened, setOpened] = useState(false);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "");
    const from = String(form.get("email") ?? "");
    const subject = String(form.get("subject") ?? "OyunKöşe");
    const message = String(form.get("message") ?? "");

    const body = [
      `Ad: ${name}`,
      `E-posta: ${from}`,
      "",
      message,
    ].join("\n");

    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      `OyunKöşe — ${subject}`,
    )}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">Ad</Label>
          <Input id="name" name="name" required autoComplete="name" placeholder="Adın" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">E-posta</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="ornek@eposta.com"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="subject">Konu</Label>
        <Input id="subject" name="subject" required placeholder="Geri bildirim, hata, iş birliği" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message">Mesaj</Label>
        <Textarea
          id="message"
          name="message"
          required
          minLength={10}
          placeholder="Kısa ve net yaz. Hata bildiriyorsan oyunun adını ve tarayıcını ekle."
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">E-posta uygulamasında aç</Button>
        <p className="text-xs text-muted-foreground">
          Form, kendi e-posta uygulamanı açar. Sunucuda mesaj saklanmaz.
        </p>
      </div>

      {opened && (
        <p className="rounded-md border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          E-posta uygulaması açılmadıysa doğrudan{" "}
          <a href={`mailto:${email}`} className="text-primary hover:underline">
            {email}
          </a>{" "}
          adresine yazabilirsin.
        </p>
      )}
    </form>
  );
}
