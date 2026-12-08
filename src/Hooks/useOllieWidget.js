import {useEffect} from "react";
import mondaySdk from "monday-sdk-js";

const monday = mondaySdk();

// Identifies the current user to the Ollie support chat (the widget itself is loaded from index.html).
// The monday session token alone identifies the user: monday signs it and Ollie verifies it.
// name/email are optional extras that Ollie shows as unverified; they may arrive later, in which case
// identify is simply called again with the same token.
// NEVER call identify(null): it would reset the visitor to a new empty chat.
// The inline stub in index.html queues identify calls made before the async embed script has loaded.
// If identify is never called, Ollie starts anonymously by itself after ~5s.
export default function useOllieWidget(user) {
    const email = user?.email;
    const name = user?.name;

    useEffect(() => {
        let cancelled = false;
        monday.get("sessionToken")
            .then(({data: token}) => {
                if (cancelled || !token) return;
                if (name || email) window.Ollie?.identify(token, {name, email});
                else window.Ollie?.identify(token);
            })
            .catch((e) => console.warn("Ollie identity failed", e));
        return () => {
            cancelled = true;
        };
    }, [name, email]);
}
