import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { getErrorMessage, getMeImage, uploadMeImage } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { mount } from "../components/mount";
import { useAxios } from "../hooks/useAxios";

const ALLOWED_EXTENSIONS: ReadonlyArray<string> = ["jpg", "jpeg", "png", "gif", "webp"];

const hasAllowedExtension = (fileName: string): boolean => {
    const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
    return ALLOWED_EXTENSIONS.includes(extension);
};

const useObjectUrl = (blob: Blob | null): string | null => {
    const [url, setUrl] = useState<string | null>(null);
    useEffect(() => {
        if (!blob) { setUrl(null); return; }
        const objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [blob]);
    return url;
};

const UploadContent = () => {
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const current = useAxios<Blob | null>(async (signal) => {
        try { return await getMeImage({ signal }); }
        catch { return null; }
    });

    const previewUrl = useObjectUrl(file);
    const currentUrl = useObjectUrl(current.data ?? null);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const selected = event.target.files?.[0] ?? null;
        setMessage(null);
        if (selected && !hasAllowedExtension(selected.name)) {
            setFile(null);
            setError(`Extensão inválida. Use: ${ALLOWED_EXTENSIONS.join(", ")}.`);
            return;
        }
        setError(null);
        setFile(selected);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        if (!file) { setError("Escolha uma imagem."); return; }
        setIsUploading(true);
        setError(null);
        try {
            await uploadMeImage(file);
            setMessage("Imagem enviada com sucesso.");
            setFile(null);
            current.reload();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div style={{ maxWidth: 480 }}>
            <AsyncState isLoading={current.isLoading} error={current.error} onRetry={current.reload}>
                <div style={{ marginBottom: "1.5rem", textAlign: "center" }}>
                    {currentUrl
                        ? <img src={currentUrl} alt="Imagem atual" className="avatar-lg" style={{ display: "block", margin: "0 auto" }} />
                        : (
                            <div className="empty-state">
                                <span className="empty-state-icon">🖼</span>
                                <span>Nenhuma imagem cadastrada.</span>
                            </div>
                        )
                    }
                </div>
            </AsyncState>

            <div className="upload-area">
                <span style={{ fontSize: "2.5rem" }}>📁</span>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
                    Formatos aceitos: {ALLOWED_EXTENSIONS.join(", ")}
                </p>
                <form onSubmit={handleSubmit} style={{ width: "100%" }}>
                    <input type="file" accept=".jpg,.jpeg,.png,.gif,.webp" onChange={handleFileChange} />
                    {previewUrl && (
                        <div style={{ marginTop: "1rem", textAlign: "center" }}>
                            <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
                                Pré-visualização
                            </p>
                            <img src={previewUrl} alt="Pré-visualização" className="avatar-lg" style={{ display: "block", margin: "0 auto" }} />
                        </div>
                    )}
                    <button
                        type="submit"
                        disabled={isUploading || !file}
                        style={{ marginTop: "1rem", width: "100%" }}
                    >
                        {isUploading ? "Enviando…" : "Enviar imagem"}
                    </button>
                </form>
            </div>

            {error   && <div className="alert alert-error"   role="alert"  style={{ marginTop: "1rem" }}>⚠ {error}</div>}
            {message && <div className="alert alert-success" role="status" style={{ marginTop: "1rem" }}>✓ {message}</div>}
        </div>
    );
};

const UploadPage = () => (
    <Page title="Imagem de perfil">
        <div className="card">
            <UploadContent />
        </div>
    </Page>
);

mount(<UploadPage />);
