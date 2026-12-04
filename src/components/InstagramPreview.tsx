import { useEffect } from "react";

const SCRIPT_SRC = "https://apps.elfsight.com/p/platform.js";

/** Feed de Instagram (Elfsight). Carga el script una sola vez. */
export default function InstagramPreview() {
    useEffect(() => {
        if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;
        const script = document.createElement("script");
        script.src = SCRIPT_SRC;
        script.async = true;
        script.defer = true;
        document.body.appendChild(script);
    }, []);

    return (
        <div className="flex min-h-[24rem] w-full justify-center [&>div]:w-full [&>div]:max-w-3xl">
            <div className="elfsight-app-10da69e9-3c4c-48c8-b773-d11d0e2bc4b8" data-elfsight-app-lazy />
        </div>
    );
}
