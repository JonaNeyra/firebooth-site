import { useEffect } from "react";

/** Añade `.is-visible` a cada `.reveal` cuando entra en pantalla. */
export function useReveal() {
    useEffect(() => {
        const items = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)"));
        if (!("IntersectionObserver" in window)) {
            items.forEach((el) => el.classList.add("is-visible"));
            return;
        }
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        io.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
        );
        items.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);
}
