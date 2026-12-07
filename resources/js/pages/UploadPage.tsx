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

/** Converte um Blob/File em URL de objeto e libera no cleanup */
const useObjectUrl = (blob: Blob | null): string | null => {
    const [url, setUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!blob) {
            setUrl(null);
            return;
        }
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
        try {
            return await getMeImage({ signal });
        } catch {
            return null; // sem imagem cadastrada (404)
        }
    });

    const previewUrl = useObjectUrl(file);
    const currentUrl = useObjectUrl(current.data);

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
        if (!file) {
            setError("Escolha uma imagem.");
            return;
        }
        setIsUploading(true);
        setError(null);
        try {
            await uploadMeImage(file);
            setMessage("Imagem enviada.");
            setFile(null);
            current.reload();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <>
            <AsyncState isLoading={current.isLoading} error={current.error} onRetry={current.reload}>
                {currentUrl ? <img src={currentUrl} alt="Imagem atual" width={160} /> : <p>Nenhuma imagem cadastrada.</p>}
            </AsyncState>
            <form onSubmit={handleSubmit}>
                <input type="file" accept=".jpg,.jpeg,.png,.gif,.webp" onChange={handleFileChange} />
                {previewUrl && <img src={previewUrl} alt="Pré-visualização" width={160} />}
                <button type="submit" disabled={isUploading || !file}>
                    {isUploading ? "Enviando…" : "Enviar"}
                </button>
            </form>
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
        </>
    );
};

const UploadPage = () => (
    <Page title="Imagem de perfil">
        <UploadContent />
    </Page>
);

mount(<UploadPage />);
