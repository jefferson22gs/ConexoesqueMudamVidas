"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function MediaUploadClient() {
  const router = useRouter();
  const [altText, setAltText] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      setFeedback({ type: "err", text: "Escolha uma imagem antes de enviar." });
      return;
    }

    setUploading(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("alt_text", altText.trim());
      formData.set("is_public", isPublic ? "true" : "false");

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data?.error ?? "Falha ao enviar arquivo.",
        });
        return;
      }

      setAltText("");
      setFile(null);
      setFeedback({ type: "ok", text: "Imagem enviada com sucesso." });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Erro de rede durante o envio." });
    } finally {
      setUploading(false);
    }
  };

  return (
    <form
      onSubmit={handleUpload}
      className="space-y-4 rounded-[12px] border border-gold bg-surface p-6"
    >
      <h2 className="font-editorial text-2xl font-semibold text-ink">
        Enviar nova imagem
      </h2>
      <p className="text-xs text-muted">
        Formatos permitidos: JPG, PNG, WebP ou AVIF até 5 MB. Imagens de rascunho devem
        ser enviadas como privadas até aprovação.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="media-file" className="text-sm font-semibold text-ink">
            Arquivo de imagem *
          </label>
          <input
            id="media-file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="editorial-input mt-1"
          />
        </div>
        <div>
          <label htmlFor="media-alt" className="text-sm font-semibold text-ink">
            Texto alternativo (descrição acessível)
          </label>
          <input
            id="media-alt"
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Ex.: Retrato de Simone Rodrigues"
            className="editorial-input mt-1"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="h-4 w-4 accent-[#1A1816]"
        />
        Imagem pública (destinada à divulgação no site — desmarque para manter privada)
      </label>

      {feedback ? (
        <p
          role={feedback.type === "ok" ? "status" : "alert"}
          className={`text-sm font-medium ${
            feedback.type === "ok" ? "text-success" : "text-danger"
          }`}
        >
          {feedback.text}
        </p>
      ) : null}

      <div>
        <button type="submit" disabled={uploading} className="btn-primary text-sm">
          {uploading ? "Enviando..." : "Enviar imagem"}
        </button>
      </div>
    </form>
  );
}
